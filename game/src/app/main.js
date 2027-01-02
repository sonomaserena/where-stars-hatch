// The page: title screen, input, cards and sheets, saves and timing. It connects the engine-independent
// core (src/core) to the drawing layer (src/render) and the browser (src/platform).
import { activityStage } from './activity-stage.js';
import { pebblePlay } from './pebble-play.js';
import { copycatPlay } from './copycat-play.js';
import { impression } from '../render/pond.js';
import { introductions } from './introductions.js';
import { glance } from './stills.js';
import { GESTURES, pose as birdPose } from '../core/acting.js';
import { v, basisQuat, quatAxis, quatMul, quatFromY, tangent, clamp, smooth } from '../core/math.js';
import { readScenery, scheduleScenery } from '../platform/landscape-cache.js';
import { startLandscape } from './landscape.js';
import { plantMeadow } from '../core/meadow.js';
import { openGrove } from '../core/grove.js';
import { onWalkway, dist, MOON_GARDEN, NEST, WAYMARKS, RADIUS, OBSTACLES, buildPlanet, buildDecor, DECOR_COUNTS, DOCK, HILL, PLACES, ORCHARD, TREES, COTTAGE_FRAME } from '../core/world.js';
import { place } from '../core/mesh.js';
import { createGame, FAVOURITE } from '../core/game.js';
import { SIZE, along, STITCH } from '../core/songbird.js';
import * as HER from '../core/birdsong.js';
import { sitTogether } from './rug-play.js';
import * as YOU from '../core/you.js';
import { buttonParts, rig, shiver, FACES as BIRD, idle as idleBird, between as betweenBird } from '../core/felt-button.js';
import * as POND from '../core/felt-frog.js';
import { screenRay, project, pick } from '../core/movement.js';
import { prepareCreature, creaturePose, modelFor, BUDLINGS, makeTrail } from '../core/creatures.js';
import { hatchlingFamily, inherit } from '../core/hatching.js';
import { emblemOf } from '../core/pair-emblem.js';
import { traits, traitLines, lookOf } from '../core/traits.js';
import { silhouette, STAGES, quirkArt } from '../core/silhouettes.js';
import { quirkPage, WHERE } from '../core/quirks.js';
import { budMesh, budRest, cushionMesh, blanketMesh, rugMesh, holdRingMesh, pathMarkMesh, hatchlingParts, frogParts, rodMesh, lineMesh, floatMesh, haloMesh, fireflyMesh, rippleMesh, appleMesh, pebbleMesh, flakeMesh, CARRY, telescopeMesh, twigMesh, strapButtonMesh } from '../core/props.js';
import { createStore, localBackend, newGarden, summary, createMirror, chooseGarden, forMirror, withLocalOnly, encode } from '../core/save.js';
import { dockInView, rodAt, rodMeshes, corkAt, REST_ARMS, ROD, BUTTON_AT } from '../core/angler.js';
import { JOURNAL, BOND, GROWTH, CARRYING, TEA_TEXT, RESTING, BRUSHING, ANGLER, GARDENER, JUNIPER, BUTTON, BIRDSONG, EVENING_END, YOU as PLAYER } from '../core/content.js';
import { graphicsLog } from '../platform/graphics-log.js';
import { createPace } from '../core/pace.js';
import { wardrobe } from '../render/player-outfit.js';
import { compareCosts, costLine, createTiming, createHitches, hitchLine, memoryLine } from '../core/timing.js';
import { STAGE_SCALE, doorMarks, doorMarksMesh, JAMB } from '../core/growth.js';
import { gardenSky } from './garden-sky.js';
import { gardenLayers, SEASONS } from '../core/seasons.mjs';
import { createFaraway } from './faraway.js';
import { createPhoto, take } from './photo.js';
import { createPrint } from './print.js';
import { LENS, rings, around, studio, studioFocus } from '../core/lens.js';
import { clockText, season, moonTonight } from '../core/sky.js';
import { createRenderer } from '../render/playcanvas.js';
import { redye } from '../render/felt-skin.js';
import { createRooms, TEA } from '../core/rooms.js';
import { unpackCarrying } from '../core/carry-clips.js';
import { brushPlay } from './brush-play.js';
import { PILLOW } from '../core/resting.js';
import { cloudsOver } from './clouds.js';
import { settled, AS_FITTED, CHIN, shadeUnder, HAIR_MEETS } from '../core/carrying.js';
import { lead } from '../core/stage.js';
import { createAudio } from '../platform/audio.js';
import { readCompanion } from '../platform/companion-file.js';
import { accountBackend } from '../platform/account.js';
import { createBirths } from './births.js';
import { createDressing } from './dressing.js';
import { openChart } from './chartview.js';
import { createSpeech, wordSize } from './speech.js';
import { hairSnapshot, outfitSnapshot, dressingSnapshot } from './hair-snapshot.js';
import { createNook } from './nook.js';
import { createTray } from './tray.js';
import { canOpenDressing, drawable, readLook } from '../core/dressing.js';
import { testCamera } from './test-camera.js';
import { treesInTheWay } from '../core/foliage.js';
import { ANIMAL, SPEED_CHECK } from '../core/live-tests.js';
import { openChoices, leaveTestRoom, setUpTestRoom } from './testroom.js';
import { dressingDrawer } from './test-drawer.js';
import { growing } from '../core/moonGarden.js';
import { toolAt, TOOLS } from '../core/gardener.js';
import { HOLDS } from '../core/juniper.js';
import { loadingLog, ordinaryWaits } from '../core/loading.js';
import { speedChoices, speedStop, sampling, launchLine, lapChange } from '../core/speed.js';
import { tryoutGarden, dateFor, HOUR } from '../core/tryout.js';
import { CHART_VERSION } from '../core/chart.js';
import { TEXTILES, assetOf, filesOf } from '../look/textileRegistry.js';

window.__wshRunning = true;
const $ = id => document.getElementById(id);
const graphics = TEST_ROOM ? graphicsLog($('scene'), BUILD_ID) : null;
if (graphics?.note()) {
  const note = document.createElement('p');
  note.className = 'note'; note.textContent = graphics.note();
  $('start').appendChild(note);
}
const T = { nav: 0 }; const mark = k => { T[k] = Math.round(performance.now()); graphics?.step(k); };
const veils = [...document.querySelectorAll('.veil')];
const errors = [];
addEventListener('error', e => { errors.push(String(e.message || e.error)); showError(); });
addEventListener('unhandledrejection', e => { errors.push(String(e.reason?.message || e.reason)); showError(); });
function showError() { const el = $('error'); el.hidden = false; el.textContent = 'Something went wrong: ' + errors.at(-1); }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- the garden on this device ----------
// In the test room (testroom.js) the garden is a pretend one, kept in memory only: the store below has nowhere
// to write, the account copy is never opened, and the founder's own garden is only read, for its settings.
// A one-use request, independent of any existing Test room choices.
const SPEED_KEY = 'wsh-speed-run';
const snapshot = TEST_ROOM && HOST === 'web' && (hairSnapshot(location.search) || outfitSnapshot(location.search));
// Getting dressed, looked at with a pretend garden; the normal hosted opening is also enabled (2.17).
const nookShot = TEST_ROOM && HOST === 'web' && !snapshot && dressingSnapshot(location.search);
const speed = (() => {
  if (!TEST_ROOM || snapshot || nookShot) return null;
  try {
    const raw = sessionStorage.getItem(SPEED_KEY);
    sessionStorage.removeItem(SPEED_KEY);
    const request = JSON.parse(raw);
    if (Number.isSafeInteger(request?.seconds) && request.seconds >= 0) return request;
  } catch {}
  return null;
})();
const loading = TEST_ROOM && HOST === 'web' ? loadingLog() : null;
if (loading) window.__asset.trace = loading.trace;
const ordinary = TEST_ROOM && HOST === 'web' && !speed && !snapshot && !nookShot ? ordinaryWaits() : null;
function loadMark(key) {
  if (TEST_ROOM && HOST === 'web') T[key] = Math.round(performance.now());
}
const TRY = (snapshot || nookShot)?.choices || (speed ? { ...speedChoices, outfit: YOU.outfitOf(speed.outfit).key } : openChoices()), ownStore = createStore(localBackend(globalThis.localStorage)), own = TRY && !speed && !snapshot && !nookShot ? ownStore.load().data : null;
const testLens = TRY && testCamera();
let liveDrawer, changeDye, changeHair;
const rehearsing = HOST === 'web' && !nookShot && TRY?.dressing;
const nameTrial = HOST === 'web' && !rehearsing && TRY?.introductions === 'first' && createStore(localBackend(globalThis.sessionStorage));
const store = TRY ? createStore(rehearsing ? localBackend(globalThis.sessionStorage) : null) : ownStore;
const pretend = TRY && tryoutGarden(TRY, own?.settings);
if (nookShot) pretend.garden.dressing = nookShot.dressing;
// The Test room's Getting dressed: the real way in and the real saving, with a pretend garden kept in this tab alone, so a reload comes back to it
const dressTest = rehearsing ? { trouble: {}, starts: 0 } : null, dressUp = canOpenDressing(HOST, !!TRY, !!(nookShot || dressTest));
if (dressTest) dressTest.begun = new Promise((ok, no) => Object.assign(dressTest, { ok, no }));
const resumed = dressTest && store.load().data;
let loaded = TRY ? { data: resumed || pretend.garden, status: 'pretend' } : store.load();
let garden = loaded.data;
if (nameTrial) {
  const previous = nameTrial.load().data;
  if (previous) {
    garden.angler.named = previous.angler.named;
    garden.birdsong.named = previous.birdsong.named;
    garden.birdsong.buttonNamed = previous.birdsong.buttonNamed;
  }
}
function playCall(name, opts = {}, animal = garden?.hatched) {
  if (name === 'trill') audio.play(animal?.family || 'bunny', { ...opts, stage: animal?.stage });
  else audio.play(name, opts);
}
const audio = createAudio(), print = createPrint({ card: $('print'), img: $('print-img'), save: $('print-save'), close: $('print-close') }); let photo = null;
// the account copy: each new build gets fresh page storage, so the garden is also kept with the player's
// account and the newer of the two is played. The title waits for it (a few seconds at most).
let mirror = createMirror(null), started = false, mirrorHeld = false;
const account = { status: 'checking', why: '' };
const accountReady = (async () => {
  if (TRY) { account.status = 'pretend'; return; }
  const { backend, why, who } = await accountBackend();
  account.why = why;
  mirror = createMirror(backend, { timeout: 6000 });
  const r = await mirror.load();
  account.status = r.status; account.seq = r.result?.seq; account.savedAt = r.result?.savedAt;
  if (r.status === 'unavailable' && !account.why) account.why = mirror.state.lastError;
  const sameAccount = store.keptWith(who);
  if (chooseGarden(loaded, r.result) !== 'remote') { if (r.status !== 'unavailable') store.nowWith(who); return; }
  if (started) { mirrorHeld = true; account.status = 'newer with the account, kept as it was'; return; } // never overwrite it with an older garden
  const data = withLocalOnly(r.result.data, garden, { sameAccount });
  if (store.adoptFrom(data, r.result.seq).ok) store.nowWith(who);
  garden = data; account.used = true;
  loaded = { ...loaded, data, status: 'account', seq: r.result.seq, savedAt: r.result.savedAt };
})();
const titleWait = Promise.race([accountReady, new Promise(r => setTimeout(r, 7000))]);
$('play').disabled = $('return').disabled = true;
$('play-sub').textContent = 'Looking for your garden…';
titleWait.then(() => { $('play').disabled = $('return').disabled = false; titleState(); dressing.invite(); });
function titleState() {
  $('play-sub').textContent = 'Start a garden: enter two births';
  if (garden) {
    $('return').hidden = false;
    $('return-sub').textContent = (garden.birth ? garden.birth.a.name + ' and ' + garden.birth.b.name + ' · ' : '') + summary(garden).text;
    $('play-sub').textContent = 'Start a fresh garden';
  }
  if (loaded.status === 'damaged') $('play-sub').textContent = 'The saved garden could not be read. Open the Toolbox, then Garden, to bring back a copy';
}
titleState();

// the lullaby begins with the first touch on the title (browsers allow sound only after one), and plays
// through the births and the egg (D-021)
document.addEventListener('pointerdown', () => {
  if (started) return;
  for (const key of ['music', 'voices']) if (garden?.settings?.[key] === false) audio.set(key, false);
  audio.mode('lullaby'); audio.start();
}, { once: true });

// Fetch the player and companion during the title.
const familyOf = g => ((!TRY && localStorage.getItem('wsh-family')) || '').match(/^(bunny|fox|bear|axolotl)$/)?.[0] || hatchlingFamily(g);   // the override is for local checks only
const models = {}, creatureFile = key => { const p = models[key] || readCompanion(key); delete models[key]; return p; };   // used once: painting it changes the bytes
if (garden?.charts || garden?.hatched) try { const { key } = modelFor(familyOf(garden), garden.hatched?.stage); models[key] = readCompanion(key); models[key].catch(() => {}); } catch { /* asked for again, and reported, when the garden opens */ }
const first = Promise.allSettled(Object.values(models));
const later = (after, keys) => HOST !== 'web' ? Promise.resolve(null) : (typeof after === 'function' ? Promise.resolve().then(after) : after).then(() => Promise.all((typeof keys === 'function' ? keys() : keys).map(k => window.__asset(k)))).then(l => l.map(a => a.bytes)).catch(err => { console.error(err); return null; });
// a file that's been unpacked, let go of. Its promise lasts as long as the page, and would keep it (D-152)
const spent = l => { if (l) for (const k of Object.keys(l)) if (l[k] instanceof Uint8Array) l[k] = null; };
const HERS = [HER.FILE, 'felt-grain', 'draco-js', 'draco-wasm', HER.FILE + '-skin'], HIS = ['resident-angler', 'felt-grain', 'draco-js', 'draco-wasm', 'resident-angler-skin', 'resident-angler-rod'];
const named = l => { const o = l && Object.fromEntries(['model', 'grain', 'js', 'wasm', 'skin', 'rod'].map((k, i) => [k, l[i]])); spent(l); return o; }, hillFirst = ['hill', 'nest'].includes(TRY?.place);
const fetchFile = key => window.__asset(key).then(a => a.bytes);
// the bumps in the ground (D-112), then the Angler, who you meet first, and his frog; then Mrs. Birdsong, and Button, who comes along with her
const mossReady = later(first, [assetOf(filesOf(TEXTILES.MAT_MOSS_TERRAIN)[0])]).then(l => l?.[0]);
const canPlant = () => liveBed && !!parts.moonGarden && !!parts.player?.clips?.includes('Plant');
const liveBed = !TRY || !!TRY.planting;
// Who the player is: what the Test room says, or the look this garden's player chose (2.17). Null for a garden without one, which keeps what it has always had
const lookFor = g => { const look = (!TRY || dressUp) && readLook(g); return look ? drawable(look) : TRY && !nookShot ? TRY : null; };
const playerNow = look => Promise.all(YOU.filesFor(look?.hair).map(fetchFile)).then(bytes => {
  mark('playerFiles');
  const [model, grain, js, wasm, skin, hair] = bytes;
  return { model, grain, js, wasm, skin, hair };
});
const clothesOf = look => HOST === 'web' && YOU.outfitOf(look?.outfit).file, early = lookFor(garden), playerFiles = playerNow(early).catch(error => ({ error }));
if (clothesOf(early)) fetchFile(clothesOf(early)).catch(() => {});      // on its way. Asked for again, and reported, when it's put on
// the cottage first of all: it's the first thing you see (D-134). Its rooms come later, or as soon as somebody goes in
let cottageBuilt = Promise.resolve(null);
// Give the player a head start over the 5.8 MB cottage, without
// holding up the rest of the garden if the player download stalls.
const cottageStart = first.then(() => Promise.race([playerFiles, new Promise(r => setTimeout(r, 5000))]));
const cottageFiles = () => ['cottage', 'cottage-' + SEASON, 'starpost', 'starpost-paint'], cottageReady = later(cottageStart, cottageFiles);
const roomsReady = later(cottageReady, ['cottage-inside']);      // and its rooms straight after, so the door's never waiting on them (D-135)
const nearest = later(HOST === 'web' ? roomsReady : first, hillFirst ? HERS : HIS), second = later(nearest, hillFirst ? HIS : HERS);
const anglerReady = (hillFirst ? second : nearest).then(named), birdReady = (hillFirst ? nearest : second).then(named);
const gardenerReady = later(TRY?.place === 'moongarden' ? first : second, ['resident-gardener', 'felt-grain', 'draco-js', 'draco-wasm', 'resident-gardener-skin', 'resident-gardener-tools', 'resident-gardener-paths']).then(l => l && { model: l[0], grain: l[1], js: l[2], wasm: l[3], skin: l[4], tools: l[5], paths: JSON.parse(new TextDecoder().decode(l[6])) });
const juniperReady = later(TRY?.place === 'orchard' ? first : gardenerReady, ['resident-juniper', 'felt-grain', 'draco-js', 'draco-wasm', 'resident-juniper-skin', 'resident-juniper-twig']).then(l => l && { model: l[0], grain: l[1], js: l[2], wasm: l[3], skin: l[4], twig: l[5] });
const frogReady = later(anglerReady, ['pond-frog']).then(l => l?.[0]), buttonReady = later(birdReady, ['resident-button']).then(l => l?.[0]);
const nestReady = later(TRY?.place === 'nest' ? first : Promise.all([nearest, second]), ['nest', 'nest-boulder', 'nest-scope']);
mark('titleShown');

// the births come first: a new garden starts from them, and a garden from before the charts is asked
// for them (and can say "later")
const births = createBirths({ openChart });
$('play').onclick = () => {
  if (garden && !confirmFresh()) return;
  loadMark('play');
  births.open({ mode: 'new', onBack: () => {}, onDone: r => { const g = newGarden(); dressing.enter('born', { saved: withBirths(g, r, true).ok }); } });
};
$('return').onclick = () => {
  loadMark('returnTap');
  if (garden.birth) return dressing.enter('return');
  births.open({ mode: 'existing', onLater: () => dressing.enter('later'), onDone: r => { dressing.enter('born', { saved: withBirths(garden, r).ok }); } });
};
// Getting dressed comes between the births and the egg (D-163); if this build or pretend scenario has no view, begin as before.
const tray = HOST === 'web' && dressUp ? createTray({ words: () => wordSize(TRY?.words), exportCopy: g => { const text = store.exportText(g); return handOver(text).then(ok => ok ? '' : text); } }) : undefined;
const nook = HOST === 'web' && dressUp ? createNook({ open: openNook, draw: drawWith, reduced: () => reduced(), shadows: () => lightShadows(), mark, tray, shown(on) {
  // the garden's own buttons wait their turn
  if (on) { const style = document.createElement('style'); style.textContent = '#game.dressing > :not(#scene, #fade, #error) { visibility: hidden }'; document.head.append(style); $('title').hidden = true; }
  $('game').classList.toggle('dressing', on);
} }) : null;
const dressing = createDressing({ garden: () => garden, save: keepGarden, lasting: () => store.persistent || !!TRY, begin: HOST === 'web' && dressTest ? beginOnce : begin, view: nook?.view, pretend: !!TRY, scenario: !!nook });
nook?.serve(dressing); tray?.serve(nook, dressing);
// counts the evenings that start, and tells the Test room what you came out wearing
function beginOnce(g) {
  dressTest.starts++; const from = performance.now(), look = readLook(g), evening = begin(g);
  if (look) { const { name, ...on } = drawable(look); Object.assign(TRY, on); }
  evening.then(() => { dressTest.took = performance.now() - from; dressTest.ok(); }, dressTest.no); return evening;
}
function withBirths(g, r, fresh) {
  g.birth = r.birth; g.charts = r.charts; g.birthSync = r.birthSync;
  if (fresh) dressing.prepare(g);
  garden = g; return writeSave();   // kept on the device straight away; with the account only if chosen
}
let freshArmed = false;
function confirmFresh() {
  // a garden is never silently replaced: the first tap asks, the second starts afresh
  if (freshArmed) return true;
  freshArmed = true;
  $('play-sub').textContent = 'Tap again to start over. Your current garden will be replaced.';
  setTimeout(() => { freshArmed = false; titleState(); }, 5000);
  return false;
}

// ---------- starting the evening ----------
let R, game, trees, parts = {}, cozyLayer, festiveLayer, ambientPatch, drawCosmos, drawClouds;
const visitDate = TRY ? dateFor(TRY) : new Date();
function applyGardenDecor() {
  const layers = gardenLayers(SEASON, garden.settings, visitDate.getMonth()+1);
  cozyLayer.show(layers.cozy); trees?.lanterns?.(layers.cozy);
  festiveLayer.show(layers.festive);
}
// Everything's drawn by one renderer, once a frame, whoever is asking: getting dressed first, then the evening
let drawing = null, playing = false;
function drawWith(f) { const first = !drawing; drawing = f; if (first) R.start(dt => drawing(dt)); }
/** The renderer and the player, in their look. Made once, by whichever needs them first. After a failure it goes on from what's already made */
let scene = null;
const openScene = look => scene ||= makeScene(look).catch(error => { scene = null; throw error; });
async function makeScene(look) {
  if (!R) {
    mark('engineStart');
    $('game').classList.add('on');
    R = createRenderer($('scene'), { lost: startAgain });
    graphics?.ready(R);
    mark('rendererReady');
    parts = makeProps();
    parts.heldApple = R.node(appleMesh(), 'prop'); parts.heldApple.show(false); parts.carry = 0;
  }
  // Build the player before starting the game loop. PlayCanvas is already rendering behind the title.
  let files = look?.hair === early?.hair && await playerFiles;
  if (!files || files.error || !files.model) files = await playerNow(look);
  let you;
  try {
    loadMark('playerBuildStart');
    const original = files.skin, tone = YOU.toneOf(look?.skin); files.skin = redye(original, YOU.TONE, tone);      // the one skin file, dyed before anything is built from it
    you = await R.loadResident(files, { name: 'The player', tone, looks: YOU.LOOKS, dye: YOU.DYE, fur: YOU.WOOL, hairDye: YOU.hairColourOf(look?.haircolour), strides: ['Walk', 'Jog'], once: YOU.ONCE, calm: reduced, baseTone: YOU.TONE, wardrobe: HOST === 'web' ? wardrobe : null });
    you.style = YOU.hairOf(look?.hair).key; you.skinKey = look?.skin; mark('playerBuilt');
    you.size(YOU.SIZE); R.stage.include(you); R.room.include(you.entity);
    loadMark('shaderStart');
    if (!await you.preparePlayer()) throw new Error('The player could not finish drawing');
    loadMark('shaderReady');
    if (clothesOf(look)) {
      loadMark('outfitStart');
      try { await you.wearOutfit(YOU.outfitOf(look.outfit), fetchFile); mark('outfitReady'); }
      catch (error) { loadMark('outfitFailed'); if (snapshot || nook?.phase === 'opening') throw error; console.error(error); if (TRY) TRY.outfit = 'default'; }      // her own clothes are still on her
    }
    if (HOST === 'web' && look && (look !== TRY || plainFace(TRY) === false)) you.applyFace(look, tone, original);
    if (TRY) {
      // Always dye the original. A swatch might also have been tapped while the body was arriving.
      changeDye = key => {
        const next = YOU.toneOf(key);
        you.retint(redye(original, YOU.TONE, next), next); you.skinKey = key;
      };
      if (!dressUp && YOU.toneOf(TRY.skin) !== tone) changeDye(TRY.skin);
      changeHair = key => you.dyeHair(YOU.hairColourOf(key));
    }
    if (HOST === 'web' && (nook?.phase === 'opening' || TRY)) parts.asMade = original;      // every other skin is dyed from this while you're choosing
    you.attach(CARRY.apple.bone, parts.heldApple, YOU.APPLE.at, YOU.APPLE.turn); parts.heldApple.local(null, null, Array(3).fill(CARRY.apple.scale / YOU.SIZE)); you.grips = {}; parts.player = you; mark('playerReady'); lightShadows().catch(e => { if (snapshot) window.snapshotFailed = true; console.error(e); });
  } catch (error) { you?.show(false); you?.entity.destroy(); throw error; } finally { spent(files); }
}
/** The cottage, once. bytes: its files, or null if they didn't come */
let raised = null;
const raiseCottage = files => raised ||= Promise.resolve(files).then(async b => b && R.buildCottage(b, SEASON, fetchFile, emblemOf(garden.charts)).finally(() => spent(b))).then(h => { if (h) { h.emblem(emblemOf(garden.charts)); parts.cottage = h; mark('cottageReady'); } else raised = null; return h; }, error => { raised = null; throw error; });
async function begin(g) {
  loadMark('begin');
  if (!scene) graphics?.start();
  garden = g; started = true;
  $('births').hidden = true;
  audio.start();
  for (const [k, on] of Object.entries(garden.settings)) if (['music','voices','sounds','farMusic'].includes(k)) audio.set(k, on);
  $('start').hidden = true; $('loading').hidden = !!nook?.up;      // coming from getting dressed, the nook stays on the screen until the garden's ready
  const say = (t, p) => { $('loading-text').textContent = t; if (p != null) $('bar').style.width = p + '%'; };
  say('Getting dressed…', 30);
  const cacheKey = HOST === 'web' ? [BUILD_ID, SEASON, HER.SEAT_FRONT] : null;
  loadMark('landscapeRead');
  const cached = cacheKey && await readScenery(cacheKey);
  if (cached) mark('landscapeCached');
  loadMark('landscapeChecked');
  const prepare = cached ? null : startLandscape(LANDSCAPE_WORKER);
  // Let the browser paint the loading screen and continue loading the player.
  await blink(0);
  const decor = cached?.decor ?? buildDecor({ season: SEASON, seatFront: HOST === 'web' ? HER.SEAT_FRONT : 0 });
  mark('decorReady');
  const landscape = (cached ? Promise.resolve(cached) : prepare?.(TREES, OBSTACLES))?.then(data => {
    if (data) mark('landscapeReady');
    return data;
  });
  say('Building the planet…', 55);
  const prepared = await landscape;
  if (!prepared) mark('landscapeFallback');
  await openScene(lookFor(g));
  loadMark('worldStart');
  const terrain = prepared?.terrain ?? buildPlanet();
  R.meadow.ground(terrain, SEASON);
  const meadow = prepared?.meadow ?? plantMeadow();
  R.meadow.plant(meadow, SEASON);
  mossReady.then(b => b && R.mossOn(b)).catch(err => { console.error(err); errors.push('The moss: ' + (err.message || err)); });   // smooth felt until it comes
  cozyLayer = R.node(decor.cozy, 'glow');
  const plainChairs = R.node(decor.seats, 'lit'), plainHouse = R.node(decor.cottage, 'lit');
  festiveLayer = R.node(decor.festive, 'lit');
  ambientPatch = R.node(decor.motes, SEASON === 'summer' ? 'firefly' : 'lit');
  applyGardenDecor();
  drawClouds = cloudsOver($('clouds'));
  drawCosmos = gardenSky($('cosmos'), lookNow());
  R.addStatic(decor.lit, 'lit');
  R.addStatic(decor.water, 'water');
  R.addStatic(decor.glow, 'glow');
  // the real trees (D-115) are asked for with the title, so they're nearly always here by now. On a slow line plain ones stand in, and
  // the real ones take their places when they come
  loadMark('groveWait');
  const planted = await Promise.race([groveReady, new Promise(r => setTimeout(r, 5000, 'late'))]), plantTrees = l => { const plain = trees; trees = R.plantGrove(openGrove(l[0]), haloMesh()); spent(l); plain?.remove(); applyGardenDecor(); game?.frame.trees.forEach((k, i) => trees.fade(i, k)); mark('treesPlanted'); }, sorry = err => { console.error(err); errors.push('The trees: ' + (err.message || err)); };
  if (planted && planted !== 'late') try { plantTrees(planted); } catch (err) { trees = null; sorry(err); }
  if (!trees) { trees = R.addTrees(decor.trees, TREES.map(t => v.mul(t.n, RADIUS)), decor.bushes); if (planted === 'late') groveReady.then(b => b && (HOST==='web'?R.stage.whenFree(()=>plantTrees(b)):plantTrees(b))).catch(sorry); }
  mark('worldReady');
  say('Waking everyone up…', 80);
  parts.telescope = R.node(telescopeMesh(), 'prop');
  nestReady.then(b => b && R.buildNest(b, SEASON, fetchFile).finally(() => spent(b))).then(n => { if (n) { parts.nest = n; plainChairs.show(false); parts.telescope.show(false); mark('nestReady'); } }).catch(err => { console.error(err); errors.push('The Nest: ' + (err.message || err)); });
  cottageBuilt = (raised || Promise.all([cottageReady, ['cottage', 'bed'].includes(TRY?.place) || pictured]).then(([b]) => raiseCottage(b))).then(h => { if (h) { h.emblem(emblemOf(garden.charts)); plainHouse.show(false); if (game) game.rooms.open = true; roomsReady.then(b => furnishHouse(h, b)).catch(err => console.error(err)); } return h; }).catch(err => { console.error(err); errors.push('The cottage: ' + (err.message || err)); });
  // the signposts and ribbons, in the same cloths, once the people are in (D-130)
  if (HOST === 'web') second.then(() => R.buildWaymarks(SEASON, fetchFile)).then(w => { parts.waymarks = w; window.__wsh.waymarks = WAYMARKS; mark('waymarksReady'); }).catch(err => { console.error(err); errors.push('The signposts: ' + (err.message || err)); });
  // the Moon Garden (D-144), after the cottage. Sample arrangements stay in the Test room.
  if (HOST === 'web') Promise.all([cottageBuilt, TRY?.place === 'moongarden' || second]).then(([h]) => h && R.buildMoonGarden(SEASON, fetchFile)).then(m => { if (!m) return; if (!liveBed) m.grow(growing(TRY)); m.sway(!TRY || TRY.gardenMotion === 'sway'); parts.moonGarden = m; mark('moonGardenReady'); }).catch(err => { console.error(err); errors.push('The Moon Garden: ' + (err.message || err)); });
  // the view from far away, laid over the garden (D-122). Its clouds come once everybody's in, and the rest when somebody looks
  if (HOST === 'web') {
    far = createFaraway({ R, fetchFile, season: SEASON, date: visitDate, moon: moonTonight(visitDate), about: () => ({ charts: garden.charts, colours: garden.hatched?.elements }), ask: TRY ? { neighbour: TRY.neighbour, mood: TRY.pair, sleep: TRY.sleepers, passing: TRY.passing, wonder: TRY.wonder } : {}, reduced, audio, keepMusic: on => { garden.settings.farMusic = on; savePending = clock + 0.1; },
      going: () => { dropStick(); dropOffer(); hideRemark(); }, back: () => { dropStick(); stamp = 0; audio.mode(game.opening ? 'lullaby' : 'garden'); },
      fail: (err, say = 'The clouds won’t part just now. Try again in a little while.') => { console.error(err); errors.push('From far away: ' + (err.message || err)); showCaption(say); } });
    second.then(() => setTimeout(far.gather, 3000)).catch(() => {});
  }
  // Mrs. Birdsong herself (CH-02), in felt and yarn (D-082). She waits a little for her model and otherwise walks on when it
  // comes. Her autumn and winter hats are knitted into her own model. Her spring and summer ones come by themselves.
  // The garden opens without waiting for people you can't see yet (founder, December 23, 2026: it "lagged a little bit when it finally
  // opened"). The Angler is unpacked as soon as there's a picture, and she is when you set off uphill or stand still a moment.
  const starts = TRY && !['egg', 'waking'].includes(TRY.age) ? TRY.place : '';   // the test room can start beside either of them
  parts.due = { angler: HOST === 'web', birdsong: HOST === 'web', frog: HOST === 'web' }; parts.waited = { angler: 0, birdsong: 0 };
  const uphill = starts === 'hill' || starts === 'nest' ? Promise.resolve() : new Promise(r => { parts.callHer = r; });
  const herself = Promise.all([birdReady, uphill]).then(async ([files]) => {
    if (!files) { parts.due.birdsong = false; return; }
    try {
      const her = await R.loadResident({ ...files, hat: await hatReady }, { name: 'Mrs. Birdsong', poses: HER.POSES, once: ['Sit', 'Greeting', 'Hat'] });
      // what she holds is placed where her hands are each frame, and the brass knob hangs from the telescope beside her
      const L = parts.lap = { piece: R.node(HER.pieceMesh(), 'prop'), L: R.node(HER.needleMesh(), 'prop'), R: R.node(HER.needleMesh(), 'prop'), book: R.node(HER.openBookMesh(), 'prop'), leaf: R.node(HER.leafMesh(), 'prop') }; for (const k in L) L[k].show(false);
      parts.moves = HER.createMoves(her.durations); const spotN = HILL.at(...HILL.herSpot);
      parts.knob = R.node(HER.knobMesh(), 'prop'); parts.knob.set(v.mul(spotN, RADIUS), basisQuat(spotN, tangent(v.mul(HILL.frame.f, -1), spotN)));
      her.wear(SEASON); R.stage.include(her); parts.bird = her; parts.birdSeen = false; her.warm(); mark('birdsongReady'); await lightShadows().catch(console.error);
    } catch (err) { console.error(err); errors.push('Mrs. Birdsong: ' + (err.message || err)); }
    spent(files); parts.due.birdsong = false;
  });
  // The Angler himself (CH-01), in his own felt and yarn. "looks" is his straw, curls and jersey, from his character file
  // (experiments/felt-angler/angler.json): the shared settings turned his dark curls dusty
  const himself = Promise.all([anglerReady, starts === 'dock' ? null : pictured]).then(async ([files]) => {
    if (!files) { parts.due.angler = false; return; }
    try {
      const him = await R.loadResident(files, { name: 'The Angler', winter: HOST === 'web' && SEASON === 'winter' ? await fetchFile('angler-winter').catch(err => { console.error(err); return null; }) : null, sits: true, once: ['Sit', 'Greeting', 'Lift', 'MakeRoom', 'Brim'],
        looks: { hair2: { glow: [0.07, 0.032, 0.013], hollow: [0.30, 0.18, 0.10] }, hair: { glow: [0.40, 0.33, 0.22], hollow: [0.42, 0.28, 0.15] }, knit: { glow: [0.22, 0.20, 0.13], hollow: [0.22, 0.19, 0.10] } } });
      const made = rodMeshes(files.rod), old = [parts.rod, parts.float]; parts.rod = R.node(made.Rod, 'prop'); parts.float = R.node(made.Cork, 'prop'); for (const n of old) n.show(false);
      parts.dangle = R.node(lineMesh(), 'prop'); parts.dangle.show(false); R.stage.include(him); parts.angler = him; parts.rodDown = null; him.warm(); mark('anglerReady'); await lightShadows().catch(console.error);
    } catch (err) { console.error(err); errors.push('The Angler: ' + (err.message || err)); }
    spent(files); parts.due.angler = false;
  });
  // The Gardener (CH-17, D-146), after the Moon Garden and the two you can already meet. "looks" is their curls, silver and wool, from
  // experiments/felt-gardener/gardener.json, and so is where their cheeks warm
  const tending = Promise.all([gardenerReady, starts === 'moongarden' ? null : himself, pictured]).then(async ([files]) => {
    if (files) try {
      const them = await R.loadResident(files, { name: 'The Gardener', tone: [0.591, 0.365, 0.188], rose: [0.205, 1.245, 0.062, 0.05], strides: ['Walk'], once: ['KneelDown', 'SitDown', 'Water', 'Tray', 'Greet'],
        looks: { hair: { glow: [0.07, 0.062, 0.056], hollow: [0.30, 0.25, 0.23] }, hair2: { glow: [0.30, 0.28, 0.26], hollow: [0.36, 0.32, 0.30] }, knit: { glow: [0.20, 0.09, 0.05], hollow: [0.26, 0.10, 0.06] } } });
      them.show(false); parts.tools = await R.gardenerTools(files.tools, SEASON, fetchFile); parts.tools.paths = files.paths; parts.tools.show(false); R.stage.include(them); parts.gardener = them; parts.gardenerSeen = false; them.warm(); await lightShadows().catch(console.error);
    } catch (err) { console.error(err); errors.push('The Gardener: ' + (err.message || err)); }
    spent(files); mark('gardenerReady');
  });
  // Juniper (CH-20) in the orchard, last of all, because the orchard is the last place on the way home. Their looks are from experiments/felt-juniper/juniper.json
  Promise.all([juniperReady, starts === 'orchard' ? null : tending, pictured]).then(async ([files]) => {
    if (files) try {
      const them = await R.loadResident(files, { name: 'Juniper', tone: [0.92, 0.66, 0.46], rose: [0.168, 1.225, 0.064, 0.05], strides: ['Walk'], once: [], looks: {hair: {glow: [0.42, 0.15, 0.06], hollow: [0.4, 0.13, 0.06]}} });
      const brass = strapButtonMesh(); for (const { at, turn } of HOLDS.buttons) { const b = R.node(brass, 'prop'), m = b.entity.render.meshInstances[0].material; m.gloss = 0.62; m.metalness = 0.35; m.update(); them.attach('Spine', b, at, quatMul(turn, quatAxis([1, 0, 0], Math.PI / 2))); }
      parts.twig = R.node(twigMesh(files.twig), 'prop'); them.attach('Grip.L', parts.twig, [0, 0, 0], HOLDS.twig); parts.twig.show(false);
      them.show(false); R.stage.include(them); parts.juniper = them; parts.juniperSeen = false; them.warm(); await lightShadows().catch(console.error);
    } catch (err) { console.error(err); errors.push('Juniper: ' + (err.message || err)); }
    spent(files); mark('juniperReady'); setTimeout(() => window.__asset.forget?.(), 5000);      // the last to come, so whatever was kept for sharing can go
  });
  // Button (CH-03) once she's here: he's his own felt, drawn by the companions' studio, and stands on her hat
  herself.then(() => buttonReady).then(async bytes => {
    if (!bytes || !parts.bird?.live) return;
    while (!parts.bird.whole()) await new Promise(r => setTimeout(r, 50));   // he stands on her hat, so not before there's a hat
    try { const P = buttonParts(bytes); parts.button = await R.loadCreature(null, { felt: () => P, onFibres: ok => mark(ok ? 'buttonFibres' : 'buttonFallback'), scale: SIZE, floor: 0 }); parts.buttonX = P.X; parts.button.show(false); R.stage.include(parts.button); parts.pebble = R.node(pebbleMesh(SIZE), 'prop'); parts.pebble.show(false); mark('buttonReady'); }
    catch (err) { console.error(err); errors.push('Button: ' + (err.message || err)); }
  });
  // the pond frog (WLD-005), once the Angler is settled. The simple one stands in only if its file can't be had
  himself.then(() => frogReady).then(async bytes => {
    if (bytes) try { const P = POND.frogParts(bytes); parts.pond = await R.loadCreature(null, { felt: () => P, scale: POND.SIZE, floor: 0 }); parts.pondX = P.X; parts.pondWarm = 3; mark('frogReady'); }
    catch (err) { console.error(err); errors.push('The pond frog: ' + (err.message || err)); }
    parts.due.frog = false;
  });
  if (starts === 'dock' || starts === 'hill' || starts === 'nest' && ['', 'invite'].includes(TRY.nest)) await Promise.race([starts === 'dock' ? himself : herself, new Promise(r => setTimeout(r, 6000))]);
  // the orchard: what a shaken tree lets go of in this season, the apples, and one to carry
  const flake = SEASON === 'spring' ? ['#e595ad', '#ffffff'] : SEASON === 'autumn' ? ['#e7b857', '#c9824a'] : ['#86ad6b', '#a9c483'];
  parts.falls = Array.from({ length: 36 }, (_, i) => { const n = SEASON === 'winter' ? R.node(haloMesh('#f4f8ff'), 'halo') : R.node(flakeMesh(flake[i % 2], 0.05), 'prop'); if (n.entity.render) n.entity.render.castShadows = false; n.show(false); return n; });
  parts.apples = Array.from({ length: 4 }, () => { const n = R.node(appleMesh(), 'prop'); n.show(false); return n; });
  parts.ring = R.node(holdRingMesh(), 'felt'); parts.ring.entity.render.castShadows = false; parts.ring.show(false); parts.ringIn = 0;
  parts.spot = R.node(pathMarkMesh(), 'felt'); parts.spot.entity.render.castShadows = false; parts.spot.show(false);
  // the sculpted creature of the family the two charts chose (D-016, D-024), as its stage's model; if anything
  // about it fails, the placeholder stays. Gardens from before the charts, which have no family, keep the bunny.
  // The game comes first: waking bigger on this visit is what sets its stage.
  const family = familyOf(garden);
  game = createGame({ garden, canPlant, trialPlanting: TRY?.planting, trialPause: TRY?.pause,
    reducedMotion: reduced(), season: SEASON, weather: '', ...(HOST === 'web' ? { stroll: HER.STROLL } : {}), ...(TRY ? { now: visitDate.getTime(), morning: TRY.age === 'waking', start: ['egg', 'waking'].includes(TRY.age) ? null : TRY.place, button: TRY.button, angler: TRY.angler, gardener: TRY.gardener, juniper: TRY.juniper, hour: HOUR[TRY.light], frog: TRY.frog, talk: TRY.talk, nest: TRY.nest, marmalade: TRY.marmalade, weather: TRY.weather || (TRY.bird || TRY.place === 'hill' ? 'dry' : '') } : {}) });
  if (parts.cottage) game.rooms.open = true;
  if (carryMoves) game.carryMoves = carryMoves; else carryingReady ||= fetchCarrying();
  if (TRY) setTheLight();
  try {
    showCreature(await readyCreature(family, garden.hatched?.stage));
    // Look Closer's stage (D-031): the same creature also draws on the stage layer, on its own rug
    parts.rug = R.node(rugMesh(), 'prop'); parts.rug.entity.render.castShadows = false; R.stage.add(parts.rug); parts.rug.set(SPOT.at);
  } catch (err) { console.error(err); creatureInfo = 'placeholder (' + (err.message || err) + ')'; errors.push(family + ': ' + (err.message || err)); }
  audio.mode(game.opening ? 'lullaby' : 'garden');
  if (game.opening) setupOpening();
  bindInput();
  nook?.close();
  $('title').hidden = true;
  $('fps').hidden = !/[?&#]fps/.test(location.href);
  playing = true; drawWith(step);
  // Allow the later arrivals to leave a checkpoint too. An interrupted load alone does not imply graphics loss.
  if (graphics) pictured.then(() => setTimeout(graphics.finish, 30000));
  if (cacheKey && !cached) scheduleScenery(pictured, mark, cacheKey, decor, terrain, meadow);
  sceneTris = (terrain.indices.length + decor.motes.indices.length + decor.cozy.indices.length + decor.festive.indices.length) / 3 + (decor.lit.indices.length + decor.glow.indices.length + decor.water.indices.length + decor.trees.reduce((a, d) => a + d.indices.length, 0)) / 3;
}
// the test room's light: held where it was chosen, or let go to pass as an evening does
let heldLight = false;
function setTheLight() {
  if (TRY.age === 'waking') return;   // that morning runs its own light
  game.visit.morning = 0; game.visit.dayAt = null;
  game.visit.hour = HOUR[TRY.light]; heldLight = TRY.clock === 'hold';
  if (TRY.light === 'morning') { game.visit.morning = 1; if (!heldLight) game.visit.dayAt = game.visit.time + 20; }
}
let sceneTris = 0, creatureInfo = 'placeholder';
// The model for a family at a stage (D-036): a budling's own where one is made, else the hatchling standing
// in. Fetched, checked, painted and loaded out of sight; showCreature puts it in place of the one before.
// One that can't be fetched or isn't what was sent leaves its own family's hatchling to stand in, as before; how old it is doesn't change.
const readyCreature = HOST !== 'web' ? (...of) => ownModel(...of) : async (family, stage, look = lookNow()) => {
  try { return await ownModel(family, stage, look); } catch (err) {
    if (modelFor(family, stage).stage === 'hatchling') throw err;
    errors.push(stage + ': ' + (err.message || err)); return ownModel(family, 'hatchling', look);
  }
};
async function ownModel(family, stage, look = lookNow()) {
  const openingStage = key => { if (!T.firstFrame) loadMark(key); };
  openingStage('creatureWait');
  const m = modelFor(family, stage), b = await creatureFile(m.key);
  if (!/matches/.test(b.check) && !/could not/.test(b.check)) throw new Error('the ' + m.key + ' file ' + b.check);
  if (!T.firstFrame) mark('creatureFiles');
  const prep = prepareCreature(b.bytes, family, look, m.stage);
  openingStage('creaturePrepared');
  const c = await R.loadCreature(prep.glb, { ...prep, onFibres: ok => { if (!T.firstFrame) mark(ok ? 'creatureFibres' : 'creatureFallback'); } }); c.show(false);
  openingStage('creatureBuilt');
  return { c, prep, b, family };
}
function showCreature({ c, prep, b, family }, keepOld = false, look = lookNow()) {
  const old = parts.creature, eyes = [], mouths = [];
  for (const pin of prep.pins) { if (!pin.mesh) continue; const n = R.node(pin.mesh, 'prop'); c.attach(pin.bone, n, pin.p, pin.r); if (pin.name === 'eyeL' || pin.name === 'eyeR') eyes.push([n, pin]); if (pin.name === 'mouth') mouths.push([n,pin]); }
  // growing up (design 5): two wing buds, one in each person's colour, riding its chest from the budling on;
  // and at its mouth, the apple it carries once it can
  const coat = look?.coat || ['#e8bd77', '#a99bc9'];
  parts.buds = prep.buds.map((d, i) => { const n = R.node(budMesh(coat[i] || coat[0], i ? -1 : 1), 'prop'); c.attach(d.bone, n, d.p, d.r); n.show(false); return [n, d, i ? -1 : 1]; });
  parts.mouthApple = null;
  if (HOST === 'web') { parts.grip = prep.grip ? R.node(null) : null; if (prep.grip) c.attach(prep.grip.bone, parts.grip, prep.grip.p); }   // where something he carries rests
  if (prep.hold) { const n = parts.mouthApple = R.node(appleMesh(), 'prop'); c.attach(prep.hold.bone, n, prep.hold.p); n.local(null, null, [1.4, 1.4, 1.4]); n.show(false); }
  Object.assign(parts, { creature: c, creatureEyes: eyes, creatureMouths: mouths, creatureFamily: family, creatureStage: prep.stage, creatureBones: prep.bones, creatureTail: prep.tail, creatureStill: null });
  if (HOST === 'web') parts.creatureRides = modelFor(family, prep.stage).spec.rides;
  creatureInfo = b.name + ', ' + Math.round(b.total / 1024) + ' KB, ' + b.check;
  R.stage.include(c);
  if (!keepOld) old?.entity.destroy();
  for (const k of ['body', 'eyes', 'earL', 'earR']) parts[k].show(false);
}
// The founder's look at a budling made for a family other than their own (D-036): its own model, painted
// with this garden's colours and genetics, on Look Closer's stage. Nothing in the garden changes; the garden's
// own little one comes back the moment the stage closes.
// follow-through for the frills, one for the evening and one for Look Closer, so moving between them isn't a turn
const trails = { world: makeTrail(), spot: makeTrail() };
const CREATURE_KEYS = ['creature', 'creatureEyes', 'creatureFamily', 'creatureStage', 'creatureBones', 'creatureTail', 'creatureRides', 'buds', 'mouthApple', 'grip'];
async function previewBudling(fam) {
  if (spot.open || spot.preview || !parts.creature) return;
  let ready;
  try { ready = await ownModel(fam, 'budling'); } catch (err) { errors.push('preview: ' + (err.message || err)); showHint('The ' + fam + ' budling could not be loaded.'); return; }
  const keep = Object.fromEntries(CREATURE_KEYS.map(k => [k, parts[k]])), info = creatureInfo;
  showCreature(ready, true); creatureInfo = info; keep.creature.show(false);
  spot.preview = { keep, stage: 'budling', family: fam };
  openCloser();
  if (!spot.open) endPreview();
}
function endPreview() {
  const p = spot.preview;
  if (!p) return;
  spot.preview = null;
  parts.creature.entity.destroy();
  Object.assign(parts, p.keep);
}
// how much bigger than its model to draw it: 1 with its stage's own model, more while one stands in
const standIn = stage => (STAGE_SCALE[stage] || 1) / (STAGE_SCALE[parts.creatureStage] || 1);
// the real season (northern hemisphere for now); a local-only override exists for layout checks
const SEASON = (() => { try { const override = !TRY && localStorage.getItem('wsh-season'); return Object.hasOwn(SEASONS,override) ? override : season(visitDate); } catch { return season(new Date()); } })();
// the season's trees and bushes, beside the player: they're in the first picture
const groveReady = later(Promise.resolve(), ['grove-' + SEASON]);
// her hat for the season
const hatReady = later(first, [HER.FILE + '-hat-' + SEASON]).then(l => l?.[0]);
const nearFull = moonTonight(visitDate).lit >= 0.995;
const reduced = () => HOST === 'web' && TRY?.tea === 'quiet' || (garden.settings.reducedMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches);

function makeProps() {
  const H = hatchlingParts(), F = frogParts();
  const hatch = R.node(null), body = R.node(H.body, 'prop', hatch), eyes = R.node(H.eyes, 'prop', hatch);
  const earL = R.node(H.ear, 'prop', hatch), earR = R.node(H.ear, 'prop', hatch);
  body.entity.render.castShadows = true;
  const frog = R.node(null), frogBody = R.node(F.body, 'prop', frog), throat = R.node(F.throat, 'prop', frog);
  throat.local(F.throatAt);
  const ripples = [0, 1, 2].map(() => R.node(rippleMesh(), 'ripple'));
  const rod = R.node(rodMesh(), 'prop'), line = R.node(lineMesh(), 'prop'), float = R.node(floatMesh(), 'prop');
  const halos = [0, 1, 2, 3].map(() => R.node(haloMesh(), 'halo'));
  const flies = Array.from({ length: 9 }, () => R.node(fireflyMesh(), 'firefly'));
  return { H, F, hatch, body, eyes, earL, earR, frog, frogBody, throat, ripples, rod, line, float, halos, flies };
}

// ---------- the orchard (D-023) ----------
function drawOrchard(f) {
  const P = parts, O = f.orchard, cam = window.__wsh.debugCam || f.camera;
  if (!O || !P.falls) return;
  P.falls.forEach((n, i) => {
    const q = O.falls[i];
    if (!q) { n.show(false); return; }
    if (q.kind === 'frost') { glow(n, q.pos, 0.07, q.alpha * 1.2, cam); return; }
    const up = v.norm(q.pos), f0 = tangent([Math.cos(q.spin), 0.3, Math.sin(q.spin)], up);
    n.show(true); n.set(q.pos, quatMul(basisQuat(up, f0), quatAxis([1, 0, 0], q.spin * 1.3)), [q.alpha, q.alpha, q.alpha]);
  });
  // the shaken tree sways about the foot of its trunk and settles
  if (O.sway) trees.turn(O.sway.tree, O.sway.quat);
  P.apples.forEach((n, i) => { const a = O.apples[i]; n.show(!!a); if (a) n.set(a.pos, a.quat, [a.scale, a.scale, a.scale]); });
  P.heldApple.show(P.holds);
}

// ---------- growing up (design 5) ----------
// the buds stand off the back as folded wings (budRest), and flutter outward when it's happy (a single lift
// with reduced motion); they only ever open outward, since folding further back would press them into the tail
// What the player's hair can lie against: the little one in their arms, where its bones are now
function leaning() {
  const c = parts.creature, list = HAIR_MEETS[parts.creatureFamily]; if (!list || parts.creatureStage === 'budling') return [];
  const marks = c.leans ||= Object.fromEntries([...new Set(list.flatMap(l => l.slice(0, 2)))].map(b => { const e = R.marker(); c.attach(b, { entity: e, local() {} }); return [b, e]; }));
  const at = b => { const p = marks[b].getPosition(); return [p.x, p.y, p.z]; }; return list.map(([a, b, r]) => [at(a), at(b), r]);
}
function drawBuds(on, t, glad = 0) {
  for (const [n, b, side] of parts.buds || []) {
    n.show(on); if (!on) continue;
    const tw = reduced() ? glad * 0.1 : (0.5 + 0.5 * Math.sin(t * 30 + side)) * 0.12 * glad + (0.5 + 0.5 * Math.sin(t * 1.6 + side)) * 0.03;
    n.local(b.p, quatMul(b.r, budRest(side, tw)), [1, 1, 1]);
  }
}
// its cushion by the door, the blanket drawn up over it, and the pencil marks on the doorframe
const pairColours = () => (Array.isArray(garden.hatched?.colours) && garden.hatched.colours.length === 2 ? garden.hatched.colours : undefined);
function drawHome(f) {
  const P = parts, C = f.cushion;
  if (C && !P.cushion) { P.cushion = R.node(cushionMesh(pairColours()), 'prop'); P.blanket = R.node(blanketMesh(pairColours()), 'prop'); P.blanket.entity.render.castShadows = false; }
  P.cushion?.show(!!C); P.blanket?.show(!!C && C.blanket > 0.02);
  if (C) {
    P.cushion.set(C.pos, C.quat);
    if (C.blanket > 0.02) { const S = STAGE_SCALE[f.hatchling.stage] || 1; P.blanket.set(v.add(C.pos, v.mul(v.norm(C.pos), 0.098)), C.quat, [S, C.blanket * S, S]); }
  }
  if (f.marksChanged) {
    P.marks?.entity.destroy(); P.marks = null;
    if (f.marks?.length) { P.marks = R.node(doorMarksMesh(f.marks), 'prop'); P.marks.entity.render.castShadows = false; }
  }
}
// its portrait for the Bond Book: on Look Closer's rug, turned a little toward you, eyes open, drawn once
// out of sight and kept with the garden as a small picture
function takePortrait(stage) {
  const H = garden.hatched, P = parts;
  if (!H || !P.creature) return;
  try {
    const S = standIn(stage), floor = [SPOT.at[0], SPOT.at[1] + 0.042, SPOT.at[2]];
    R.stage.show(true);
    const half = 0.44 * STAGE_SCALE.budling, tan = Math.tan(R.wide * Math.PI / 360) * Math.min(1, R.aspect), d = half / tan;
    const centre = [floor[0], floor[1] + 0.33 * STAGE_SCALE.budling, floor[2]];
    R.setCamera([centre[0], centre[1] + d * 0.12, centre[2] + d], centre, [0, 1, 0]);
    // the budling turned further, so one of its buds shows; both framed alike, so the bigger one looks bigger
    P.creature.set(floor, basisQuat([0, 1, 0], v.norm(stage === 'hatchling' ? [0.32, 0, 1] : [0.85, 0, 1])), [S, S, S]); P.creature.show(true);
    const pose = creaturePose(P.creatureBones, { t: 0.4, moving: false, asleep: false, eyes: 1, ears: [0, 0], wiggle: 0, reduced: true, tail: P.creatureTail });
    if (HOST === 'web' && photo?.state.gazing === 'it') {
      const head = P.creatureBones.head, [x,,z] = pose.turns[head] || [0,0,0];
      pose.turns[head] = [x, glance(H,photo.state.base.pos), z];
    }
    P.creature.pose(pose.turns, [P.creatureBones.chest, pose.chest], pose);
    for (const [n, pin] of P.creatureEyes || []) n.local(pin.p, pin.r, [1, 1, 1]);
    for (const [n,pin] of P.creatureMouths || []) n.local(pin.p,pin.r,[pose.mouthWidth,1,1]);
    drawBuds(stage !== 'hatchling', 0, 0); P.mouthApple?.show(false);
    const img = R.snapshot(176, (g, n) => { const r = g.createRadialGradient(n / 2, n * 0.42, 4, n / 2, n / 2, n * 0.75); r.addColorStop(0, '#fff7e6'); r.addColorStop(0.6, '#f3e7cf'); r.addColorStop(1, '#e3d2b6'); g.fillStyle = r; g.fillRect(0, 0, n, n); });
    H.portraits = { ...(H.portraits || {}), [stage]: { img, at: new Date().toISOString() } };
    savePending = clock + 0.3;
  } catch (err) { errors.push('portrait: ' + (err.message || err)); }
  R.stage.show(false);
  if (lastFrame) draw(lastFrame, 0);   // everything back where it was before this frame is shown
}
function showTucked(e) {
  if (speech.wait(() => showTucked(e))) return;
  if (game.visit.ended || game.frame.hatchling.mode !== 'tucked') return;
  const el = card('tucked', `<div class="who name">Sleep tight, ${esc(e.name)}</div><p>${esc(GROWTH.bedtime)}</p><div class="row"><button class="primary" data-m>Sleep until morning</button><button data-s>Let it sleep</button></div>`);
  el.onclick = ev => {
    if (ev.target.closest('[data-m]')) game.act('sleep:morning');
    else if (ev.target.closest('[data-s]')) game.act('sleep:stay');
    else return;
    el.remove();
  };
}
// bedtime to morning: the night falls, the garden is saved, and the next day's visit starts in the morning
function showNight(e) {
  speech.forget(); speech.close(); dropOffer();
  for (const c of document.querySelectorAll('#cards .card')) c.remove();
  const veil = $('night'), quick = reduced();
  $('night-text').textContent = 'Goodnight, ' + e.name;
  veil.hidden = false; requestAnimationFrame(() => veil.classList.add('on'));
  writeSave();
  // its budling model, where one is made, readied in the dark and put in its place before the morning shows
  const fam = parts.creatureFamily, next = fam && parts.creatureStage === 'hatchling' && modelFor(fam, 'budling').stage === 'budling'
    ? ownModel(fam, 'budling').catch(err => { errors.push('budling: ' + (err.message || err)); return null; }) : null;
  setTimeout(async () => {
    game = createGame({ garden, canPlant, trialPlanting: TRY?.planting, trialPause: TRY?.pause,
      reducedMotion: reduced(), season: SEASON, morning: true, ...(HOST === 'web' ? { stroll: HER.STROLL } : {}), ...(TRY ? { now: visitDate.getTime() + 864e5 } : {}) });
    heldLight = false; game.carryMoves = carryMoves;
    lastAction = ''; lastSky = ''; parts.birdSeen = false; parts.carry = 0;
    audio.mode('garden');
    $('night-text').textContent = 'Morning';
    const ready = next && await next;
    if (ready && garden.hatched?.stage === 'budling') showCreature(ready); else ready?.c.entity.destroy();
    setTimeout(() => { veil.classList.remove('on'); setTimeout(() => { veil.hidden = true; }, quick ? 0 : 1500); }, quick ? 600 : 1600);
  }, quick ? 900 : 3200);
}
// the Bond Book's Growing up page: its portraits, and the doorframe with its dated pencil marks
const STAGE_NAME = { hatchling: 'Hatchling', budling: 'Budling', bloom: 'Bloom' };
const portraitOk = s => typeof s === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s);
function doorframeSvg(H, fam) {
  const marks = doorMarks(H), k = 170, base = 236, y = m => base - (m.y - JAMB.step) * k;
  const day = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const lines = marks.map(m => m.reached
    ? `<line x1="22" x2="54" y1="${y(m)}" y2="${y(m)}" stroke="#4b4652" stroke-width="2.4" stroke-linecap="round"/><text x="62" y="${y(m) + 1}" font-weight="700">${STAGE_NAME[m.stage]}</text>${m.date ? `<text x="62" y="${y(m) + 14}" fill="#7d6f8a">${esc(day(m.date))}</text>` : ''}`
    : `<line x1="22" x2="54" y1="${y(m)}" y2="${y(m)}" stroke="#a39cab" stroke-width="1.6" stroke-dasharray="3 4"/><text x="62" y="${y(m) + 4}" fill="#a39cab">${STAGE_NAME[m.stage]}, someday</text>`).join('');
  const shadow = silhouette(fam, 'bloom').replace('<svg ', '<svg x="92" y="4" width="66" height="66" opacity=".22" ');
  const said = marks.map(m => STAGE_NAME[m.stage] + (m.reached ? (m.date ? ', marked ' + day(m.date) : ', marked') : ', still to come')).join('; ');
  return `<svg class="doorframe" viewBox="0 0 170 250" role="img" aria-label="Pencil marks on the doorframe: ${esc(said)}" font-size="11">${shadow}<rect x="20" y="6" width="36" height="232" rx="3" fill="#d9b48c"/><rect x="56" y="6" width="6" height="232" fill="#8b6c98"/><rect x="6" y="236" width="74" height="10" rx="2" fill="#cbbba6"/>${lines}</svg>`;
}
function growingPage() {
  const H = garden.hatched; if (!H) return '';
  const fam = parts.creatureFamily || H.family || 'bunny', colour = (H.profile?.coat || ['#f0c8a8'])[0], marks = doorMarks(H);
  const pics = marks.filter(m => m.reached).map(m => {
    const p = H.portraits?.[m.stage];
    return `<figure>${portraitOk(p?.img) ? `<img src="${p.img}" alt="${esc(H.name)} as a ${m.stage}">` : silhouette(fam, m.stage)}<figcaption>${STAGE_NAME[m.stage]}</figcaption></figure>`;
  }).join('');
  const grown = marks[1].reached;
  return `<article class="bond-page bond-grow" style="--now:${colour}"><h3 class="name">Growing up</h3><p class="meta">${grown ? 'Measured against the doorframe, each time it grew' : 'Measured against the doorframe'}</p><div class="grow-row">${pics}${doorframeSvg(H, fam)}</div></article>`;
}

// ---------- the opening: the falling stars, the felt egg and the hatching (D-021) ----------
function setupOpening() {
  const [a, b] = game.kin.colours, gold = '#ffd58a';
  parts.egg = R.morph(game.egg.mesh, 'felt');
  parts.op = {
    stars: [a, b].map(c => R.node(haloMesh(c), 'halo')),
    hearts: [0, 1].map(() => R.node(haloMesh('#fffaf0'), 'halo')),
    sparks: [a, b].map(c => Array.from({ length: 26 }, () => R.node(haloMesh(c), 'halo'))),
    flash: R.node(haloMesh('#fff4dc'), 'halo'), core: R.node(haloMesh(gold), 'halo'), aura: R.node(haloMesh(gold), 'halo'),
  };
  $('game').classList.add('opening');
}
// a glow disc turned to face the camera; hidden when too small or too faint to see
function glow(node, pos, size, k, cam) {
  if (!pos || size < 0.005 || k < 0.01) { node.show(false); return; }
  const toCam = v.norm(v.sub(cam.pos, pos)), side = Math.abs(toCam[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  node.show(true);
  node.set(pos, basisQuat(toCam, tangent(side, toCam)), [size, 1, size]);
  node.brightness(k);
}
function drawOpening(f) {
  const P = parts, O = P.op;
  if (!O) return;
  const o = f.opening, cam = window.__wsh.debugCam || f.camera;
  if (!o) {   // over: put it all away
    P.egg.destroy(); for (const n of [...O.stars, ...O.hearts, ...O.sparks.flat(), O.flash, O.core, O.aura]) n.entity.destroy();
    P.egg = P.op = null; $('game').classList.remove('opening');
    return;
  }
  const E = o.egg;
  P.egg.show(E.show);
  if (E.show) { P.egg.set(E.pos, E.quat, [E.scale, E.scale, E.scale]); if (f.eggChange) P.egg.update(f.eggChange); }
  O.stars.forEach((n, i) => { const s = o.stars[i]; glow(n, s?.pos, s ? s.size : 0, 0.85, cam); glow(O.hearts[i], s?.pos, s ? s.size * 0.22 : 0, 0.9, cam); });
  const by = [[], []]; for (const s of o.sparks) by[s.who].push(s);
  O.sparks.forEach((list, w) => list.forEach((n, i) => { const s = by[w][by[w].length - 1 - i]; glow(n, s?.pos, s ? s.size : 0, s ? s.alpha * 0.9 : 0, cam); }));
  glow(O.flash, o.flash?.pos, o.flash?.size || 0, (o.flash?.alpha || 0) * 1.3, cam);
  glow(O.core, o.core.pos, o.core.size, o.core.alpha * 1.2, cam);
  glow(O.aura, o.aura.pos, o.aura.size, o.aura.alpha, cam);
}
// the name written in stars: the letters drawn on a hidden canvas, sampled into dots, joined by faint lines
function constellation(name) {
  const W = 640, Hh = 190, c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 150; do { g.font = `700 ${size}px Georgia, 'Times New Roman', serif`; size -= 6; } while (g.measureText(name).width > W - 40 && size > 40);
  g.fillText(name, W / 2, Hh / 2 + 6);
  const px = g.getImageData(0, 0, W, Hh).data, pts = [], gap = 11;
  let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let y = 4; y < Hh; y += 5) for (let x = 4; x < W; x += 5) {
    if (px[(y * W + x) * 4 + 3] < 128 || rnd() > 0.6) continue;
    if (pts.every(p => Math.hypot(p[0] - x, p[1] - y) > gap)) pts.push([x, y]);
  }
  pts.sort((a, b) => a[0] - b[0]);
  // each star joins its nearest neighbour to the right, if it is close: strokes of light along the letters
  const lines = [];
  pts.forEach((p, i) => { let best = null, bd = gap * 1.9; for (let j = i + 1; j < pts.length && pts[j][0] - p[0] < bd; j++) { const d = Math.hypot(pts[j][0] - p[0], pts[j][1] - p[1]); if (d < bd) { bd = d; best = pts[j]; } } if (best) lines.push([p, best]); });
  const dots = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${(1.7 + rnd() * 2).toFixed(1)}" style="animation-delay:${(p[0] / W * 1.6 + rnd() * 0.3).toFixed(2)}s"/>`).join('');
  const ls = lines.map(([a, b]) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="animation-delay:${(a[0] / W * 1.6 + 0.4).toFixed(2)}s"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><g class="ls">${ls}</g><g class="dots">${dots}</g></svg>`;
}
function showMeet(e) {
  if (speech.wait(() => showMeet(e))) return;
  const sky = $('named'); sky.innerHTML = constellation(e.name); sky.hidden = false;
  requestAnimationFrame(() => sky.classList.add('on'));
  audio.play('chime', { delay: 0.6 });
  const b = garden.birth, k = game.kin, el = x => x[0].toUpperCase() + x.slice(1);
  const from = b ? `${esc(b.a.name)}’s ${esc(k.elements.a)} and ${esc(b.b.name)}’s ${esc(k.elements.b)}` : '';
  setTimeout(() => {
    const c = card('meet', `<div class="who name">${esc(e.name)}</div><p>In the middle of the flower, someone new. Overhead, the stars have spelled out a name.</p><p>Hatched from two stars${from ? ': ' + from : ''}. ${el(k.element)} runs strongest through you both.</p><div class="row"><button class="primary">Hello, ${esc(e.name)}</button></div>`);
    c.onclick = ev => {
      if (!ev.target.closest('button')) return;
      c.remove(); sky.classList.remove('on'); setTimeout(() => { sky.hidden = true; sky.innerHTML = ''; }, 1200);
      audio.mode('garden');
      game.act('meet:done');
    };
  }, reduced() ? 300 : 2200);
}

// ---------- each frame ----------
const input = { x: 0, y: 0 }, keys = new Set(); let dropStick = () => {}, stickHeld = false, stickAt = Infinity, stickSmall = false;
let seenFirst; const pictured = new Promise(r => { seenFirst = r; }); pictured.then(() => { loadMark('pictured'); R.aside(); });   // the first picture is on the screen
const pace = createPace(), timing = createTiming(), hitches = createHitches(); let peopleDrawn = [], costing = false, lastCosts = [], roomCosts = [];
// coming back to the page isn't a slow frame
document.addEventListener('visibilitychange', () => { stamp = 0; });
// what had just happened, for a hitch: anything that got ready in the last few seconds, and where you were
const lately = real => { const now = performance.now(), near = Object.entries(T).filter(([, t]) => t > now - real * 1000 - 2500).map(([k]) => k), at = lastFrame?.player.pos; return [indoors ? 'indoors' : far?.up ? 'far away' : at ? Math.round(Math.acos(Math.min(1, v.dot(v.norm(at), PLACES.hill))) * RADIUS) + ' m from the hill' : 'opening', ...near, ...R.recentBuilds(now - real * 1000 - 100)].join(', '); };
 let stamp = 0, firstFrame = true, fpsAcc = [], fpsShown = 0, clock = 0;
let test = null, lastTest = null, lastFar = null, lastRooms = [], lastMemory = [], farShapes = 0, far = null, savePending = 0;
// The garden games that can be played up close (D-181), and their buttons. Taking one out of here sends it back to the outdoor button,
// which still works. Hide and seek and the tall step stay outside: one is about where it's hiding, the other about the real boards.
const CLOSE = HOST==='web' ? {
  stone: { label:'Play with the pebble', ready:()=>parts.playStone, play:(...a)=>pebblePlay(...a) },
  copy: { label:'Play Copycat', ready:()=>parts.player?.grips && parts.player.whole(), play:(...a)=>copycatPlay(...a) },
} : {};
const broken={};      // a close game that failed isn't offered again this visit
let activity, offer, clearGestures, returnFrame=false, worldTicks=0;
const available=()=>!indoors && !moving && !spot.open && !far?.up && !test && !document.hidden &&
  !photo?.on && !photo?.state.busy && !photo?.state.frozen && !game.tripod && !liveDrawer?.open &&
  !game.opening && veils.every(n=>n.hidden) && !$('game').matches('.talking,.clean,.spot,.far-up');
function joinPlay(token) {
  if (!available() || activity || !token || token!==game.invite.offer()) return;
  const session=game.invite.claim(token);
  if (session) upClose(session,CLOSE[session.kind].play);
}
// Brushing has no invitation: you ask it, from its card. The next picture shows where it's standing, which is where it goes back to
let brushSoon=false; const brushable=()=>HOST==='web' && game.canBrush && !!parts.creature?.near && !broken.brush;
function joinBrush() {
  brushSoon=false; if (!available() || activity || !brushable()) return false;
  const session=game.claimBrush(); if (!session) return false;
  upClose(session,(...a)=>brushPlay(...a,{mind:session.mind,name:garden.hatched.name,sound:k=>k==='brush'?audio.play('brush'):playCall('trill',{gain:k==='moth'?.35:.45})})); return !!activity;
}
function upClose(session,start) {
  const P=parts, prior=spot.dark, background=$('game').style.getPropertyValue('--spotbg');
  clearGestures(); dropStick(); spot.open=true;
  const restore=(sent,leave)=>{
    activity=null; spot.open=false; spot.dark=prior;
    $('game').style.setProperty('--spotbg',background);
    // Felt uses shader matrices and lighting as well as entity transforms.
    try { P.restoreCreature?.(); } catch(e) { failed(e); }
    if (sent) P.playStone?.show(false);
    if (sent||leave) { game.frame.action=null; if (sent) game.frame.stone=null; }
    dropStick(); stamp=null; returnFrame=true;
    actionButton(sent||leave?null:game.frame.action);
    ($('action').hidden ? $('tools-btn') : $('action')).focus({preventScroll:true});
  };
  const failed=e=>{broken[session.kind]=true;console.error(e);};
  try {
    const play=start(P,R,SPOT.at,game.frame.hatchling,standIn(game.stage),drawBuds,reduced());
    const mounted=activityStage({session,renderer:R,play,still:reduced(),restore,failed,
      backdrop:()=>hangCloth((lastFrame?.sky?.stars??0)>.5?'night':'day')});
    if (mounted.phase!=='idle') activity=mounted;
  } catch(e) { session.finish();failed(e);restore(); }
}
// Our door (3.2): each time the Test room asks, the real door swings open, stands a moment and shuts. shown: the last time it finished
const swinging = { now: 0, shown: 0, held: 0, shutting: false };
function doorState() {
  const h = parts.cottage;
  return { here: !!h, ready: !!h?.ready && (TRY.door !== 'open' || h.furnished) && veils.every(el => el.hidden), emblem: h?.stars, swing: h?.swing || 0, shown: swinging.shown, indoors, away: far?.up || spot.open || photo?.on || moving };
}
function swingDoor(asked, dt) {
  const S = swinging, h = parts.cottage; if (S.now !== asked) { if (S.now) Object.assign(S, { now: 0, held: 0, shutting: false }); if (asked && S.shown !== asked && h?.ready && h.furnished && h.swing < 0.01 && (S.held += dt) > 1) Object.assign(S, { now: asked, held: 0 }); return; }
  if (asked && !S.shutting && h.swing > 0.99 && (S.held += dt) > 1.8) S.shutting = true;
  if (S.shutting && h.swing < 0.01) Object.assign(S, { now: 0, shown: asked, held: 0, shutting: false });
}
// Tea at home (3.3): where that's got to. Asked for again, the Test room takes you to the kitchen, or to one of the new things
const teaState = () => ({ here: indoors && !moving, nook: rooms.cam.nook, step: rooms.tea?.step, poured: rooms.tea?.poured, floor: rooms.walker.floor, bed: !!rooms.walker.bed, away: far?.up || spot.open || photo?.on || moving });
function seeTea(ask) { if (!ask || !indoors || moving) return; rooms.stop(); if (ask === 'kitchen') rooms.act('nook:kitchen'); else if (ask.fit) { rooms.enter({ with_: rooms.pet.on, still: reduced(), grown: garden.hatched?.stage === 'budling' }); rooms.cam.look('fitting', ask); } else rooms.cam.leave(); }
const doorSwing = () => swinging.now && !swinging.shutting ? 'arrival' : '';
function togetherState() {
  const r = game.resting, mind = game.brushing?.mind, m = mind?.moth;
  return { phase: activity ? activity.phase : r ? r.meet ? 'meet' : r.c.phase : '', moth: m && (m.land > .5 ? 'down' : 'up'), away: indoors || far?.up || photo?.on || spot.open && !activity };
}
function playState() {
  return {phase:activity?.phase || game.invite.phase, offer:!!game.invite.offer(), broken:!!broken[TRY.closeGame],
    face:activity?.face || game.frame.hatchling?.feeling, away:!activity&&!available()};
}
function step(dt) {
  const now = performance.now(), real = stamp ? (now - stamp) / 1000 : dt; stamp = now;
  if (HOST === 'web' && game?.invite) {
    if (TRY?.affection) liveDrawer?.together?.(togetherState());
    if (TRY?.pebble) liveDrawer?.play?.(playState());
    if (activity) {
      timing.push(real);
      if (savePending) {savePending=0;writeSave();}
      activity.tick(Math.min(.1,real)); return;
    }
    if (returnFrame) {returnFrame=false;stamp=null;return;}
    if (TRY?.pebble && game.invite.phase && (liveDrawer?.open || document.hidden)) return;
  }
  if (HOST === 'web' && photo?.state.frozen) {
    const delta = Math.min(.08, real), f = photo.state.drawn;
    const base = indoors ? rooms.reframe(delta,R.aspect) : game.reframe(delta);
    const c = photo.through(base,f,delta,R.aspect);
    R.setCamera(c.pos,c.target,c.up,c.fov);
    if (!indoors && game.frame.treesChanged) game.frame.trees.forEach((k,i) => trees.fade(i,k));
    return;
  }
  clock += dt;
  if (HOST === 'web' && TRY?.carry) { const a = indoors ? rooms.arms : game.carrying, c = a?.c; liveDrawer?.carrying({ phase: !a ? game.player.auto?.then === 'carry' ? 'walkup' : '' : a.meet ? 'meet' : c.phase, t: c?.t, walking: c?.walking, drowse: c?.drowse, asleep: c?.asleep, auto: indoors ? !!rooms.auto : !!game.player.auto && game.player.auto.then !== 'ground', indoors, nap: indoors && !a && !!rooms.pet.bed, away: far?.up || spot.open || photo?.on }); }
  if (HOST === 'web' && TRY && liveDrawer) swingDoor(liveDrawer.door(TRY.door ? doorState() : {}), dt);
  if (HOST === 'web' && TRY) seeTea(liveDrawer?.tea?.(TRY.tea ? teaState() : null));
  liveDrawer?.watch(game.trial, indoors || far?.up || spot.open);
  if (TEST_ROOM) liveDrawer?.controls?.(tried, { walking: game.player.auto?.then === 'ground', onJetty: !indoors && onWalkway(game.player.w.n), away: far?.up || spot.open || veils.some(el => !el.hidden) });
  restStick();
  if (!document.hidden && !firstFrame) played += real;
  if (firstFrame) { firstFrame = false; stickAt = performance.now() + 7000; mark('firstFrame'); requestAnimationFrame(() => setTimeout(seenFirst, 60)); }
  else if (!document.hidden) { timing.push(real); hitches.see(real, clock, () => lately(real)); }
  if (!liveDrawer?.measuring && !far?.up && !spot.open && !document.hidden && !costing) { const fine = pace.tick(real); if (fine) { R.fine(fine); test?.resized(); } }      // struggling: a slightly softer picture, if that helps
  R.sharpen(real, !liveDrawer?.measuring && !document.hidden && !far?.up && !spot.open && !photo?.on && !test && !speed && !costing && !game.opening && veils.every(el => el.hidden));
  fpsAcc.push(real);
  if (clock - fpsShown > 0.5) { $('fps').textContent = Math.round(fpsAcc.length / fpsAcc.reduce((a, b) => a + b, 0)) + ' fps'; fpsAcc = []; fpsShown = clock; }

  let ix = input.x, iy = input.y;
  if (keys.size) { ix = (keys.has('d') || keys.has('arrowright')) - (keys.has('a') || keys.has('arrowleft')); iy = (keys.has('w') || keys.has('arrowup')) - (keys.has('s') || keys.has('arrowdown')); }
  const inp = { x: ix, y: iy, photo: !!photo?.on, dockInView: parts.dockInView };
  if (test) test.tick(dt, inp);
  if (far?.up) { game.resetFollow(); far.tick(real); if (savePending && clock > savePending) { savePending = 0; writeSave(); } return; }   // the evening waits under the view from far away (D-122)
  if (spot.open) { game.resetFollow(); spotTick(real); return; }   // Look Closer pauses the evening; only its stage draws
  if (indoors) { roomStep(dt, inp); if (savePending && clock > savePending) { savePending = 0; writeSave(); } return; }   // the evening waits outside (D-061)
  const before = ordinary?.watching() && Math.hypot(ix, iy) > 0.15 && !test && !document.hidden
    ? game.player.w.n.slice() : null;
  if (heldLight) game.visit.hour = HOUR[TRY.light];
  const shot = HOST === 'web' && photo?.state;
  const framed = !!(shot && (shot.picked || shot.lock || shot.focus || shot.look || shot.gazing || shot.busy || shot.tripod));
  if (TRY) game.holdTrial(!liveDrawer || liveDrawer.open);
  let left = dt, f, marks = false, trees = false; do { worldTicks++; f = game.update(Math.min(left, 0.09), inp, framed, moving); marks ||= !!f.marksChanged; trees ||= !!f.treesChanged; left -= 0.09; } while (left > 0.001); if (marks) f.marksChanged = true; if (trees) f.treesChanged = true;      // a slow frame is still the time it took (D-135)
  lastFrame = f;
  if (HOST === 'web') lookBack(f, dt);
  draw(f, dt);
  if (brushSoon) joinBrush();
  if (before) ordinary.step(before, game.player);
  handleEvents();
  if (savePending && clock > savePending) { savePending = 0; writeSave(); }
}

// who is still on their way: Mrs. Birdsong is sent for on the way uphill, or in the first still moment once the Angler is settled,
// and never in the middle of the hatching. Anyone late by more than six seconds of your company sends the stand-in.
let stillFor = 0, stoodAt = null, touchedAt = 0; const handsOff = () => !fingers.size && !keys.size && performance.now() - touchedAt > 600, fingers = new Set();
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(t, e => { if (t === 'pointerdown') fingers.add(e.pointerId); else if (t !== 'pointermove') fingers.delete(e.pointerId); if (t !== 'pointermove' || fingers.size) touchedAt = performance.now(); }, true);
addEventListener('blur', () => fingers.clear());
function expecting(f, dt) {
  const P = parts; stillFor = stoodAt && v.len(v.sub(stoodAt, f.player.pos)) < 0.004 ? stillFor + dt : 0; stoodAt = f.player.pos;
  if (P.callHer && !game.opening && (v.dot(v.norm(f.player.pos), PLACES.hill) > Math.cos(22 / RADIUS) || !P.due.angler && stillFor > 1.5)) { mark('birdsongCalled'); P.callHer(); P.callHer = null; }
  for (const [who, near] of [['angler', f.angler.show], ['birdsong', f.birdsong.show]]) if (P.due[who] && near && (P.waited[who] += dt) > 6) P.due[who] = false;
}
// Indoors nothing out in the garden is on the screen. The first frame in there puts it all away, and after that it's left alone (D-140)
let gardenAway = false;
const ABED = [['UpperArm.L', [0, 0, 1], 28], ['UpperArm.R', [0, 0, 1], -28], ['Head', [0, 1, 0], 22]];
/** The stitched ring under whoever the camera has hold of. It opens out from their feet and draws in again, and it isn't in photographs */
function drawRing(f, dt) {
  const P = parts, h = !indoors && !photo?.on ? f.held : null; if (h) { if (P.ringFor !== h.id) P.ringIn = 0; P.ringFor = h.id; P.ringAt = h; } else if (!P.ringAt) return;
  P.ringIn = reduced() || photo?.on || indoors ? (h ? 1 : 0) : Math.min(1, Math.max(0, P.ringIn + (h ? dt / 0.35 : -dt / 0.2))); P.ring.show(P.ringIn > 0.01); if (P.ringIn <= 0) { P.ringAt = P.ringFor = null; return; }
  const { pos, size } = P.ringAt, n = v.norm(pos), side = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], k = size * smooth(P.ringIn); P.ring.set(v.add(pos, v.mul(n, 0.012)), basisQuat(n, tangent(side, n)), [k, 0.4, k]);
}
/** The small stitched mark where you've tapped to walk to (D-197): a second of it, whether or not you can hear the tap. With Reduce motion on it only comes and goes */
function drawSpot(f) {
  const S = parts.spot, h = !indoors && !photo?.on ? f.spot : null; S.show(!!h); if (!h) return;
  const n = v.norm(h.pos), side = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], k = 0.24 * (reduced() ? 1 : h.size); S.set(v.add(h.pos, v.mul(n, 0.015)), basisQuat(n, tangent(side, n)), [k, 0.24, k]);
}
function lookBack(f, dt) {
  const root = $('game'), P = parts;
  const free = game.player.mode === 'free' && !game.opening && !document.hidden && !photo?.on && !indoors &&
    !root.matches('.talking,.clean,.spot,.far') && !document.body.classList.contains('testing') && veils.every(el => el.hidden);
  const show = P.introduce ??= introductions(root);
  function greet(id, name, pos, ready, memory, key = 'named') {
    const d = dist(game.player.w.n, v.norm(pos));
    const point = free && ready && d < 3.6 && project(f.camera, f.camera.fov || R.wide, R.aspect, pos);
    const amount = show(id, name, d, dt, reduced(), point, memory[key], () => {
      memory[key] = true;
      if (nameTrial) nameTrial.save(garden);
      else savePending = clock + .1;
    });
    return free && ready ? amount : 0;
  }
  const A = f.angler, B = f.birdsong, st = game.button.st;
  P.lookAngler = greet('angler', 'The Angler', A.pos, A.show && P.angler && !P.due.angler && !A.talk && ['Fish','Lift','Sit'].includes(A.clip), garden.angler);
  P.lookHer = greet('birdsong', 'Mrs. Birdsong', B.pos, B.show && !P.due.birdsong && P.moves && P.bird.whole() && !B.act && !B.atScope && B.clip !== 'Walk' && !TRY?.bird, garden.birdsong);
  const centre = game.button.target().centre;
  P.lookButton = greet('button', 'Button', v.sub(centre, v.mul(v.norm(centre), .13)),
    f.button.show && P.button && st.seenAt && !st.trip && !st.answer && !st.ask && st.doing !== 'asleep', garden.birdsong, 'buttonNamed');
}
function photoAct(id, actor, act) {
  if (HOST === 'web' && photo?.state.gazing === id) act.yaw = glance(actor,photo.state.base.pos)*180/Math.PI;
  return act;
}
function draw(f, dt = 1 / 60) {
  if (photo) f = photo.light(f, dt);
  const P = parts, away = indoors && gardenAway; gardenAway = indoors;
  if (HOST === 'web') {
    if (f.stone && !indoors) {
      const {n,spin}=f.stone, stone=P.playStone ??= R.node(pebbleMesh(0.23),'prop');
      const roll=quatAxis([1,0,0],spin);
      P.stoneAt=[v.mul(n,RADIUS+0.045*Math.abs(Math.sin(spin))),quatMul(basisQuat(n,tangent(f.player.pos,n)),roll)];
      stone.show(true); stone.set(...P.stoneAt);
    } else if (P.playStone) { P.playStone.show(false); }
  }
  P.player.set(f.player.pos, f.player.quat);
  const inThere = !!f.player.hidden; if (inThere || P.playerIn) P.player.show(!inThere); P.playerIn = inThere; P.player.marmalade?.(!!f.player.marmalade);      // in the Nest, with the door shut
  if (snapshot?.pose) P.player.play(snapshot.pose, 0, snapshot.phase, 0);
  else if (TRY?.pose) P.player.play(TRY.pose, 1);
  else P.player.play(f.player.clip, f.player.rate, f.player.phase, f.player.phase == null ? 0.25 : 0);
  P.player.live(dt, { lively: !reduced() && !f.player.lids, act: { rest: f.player.lids || 0 } });
  if (f.player.lying) for (const [bone, axis, deg] of ABED) P.player.bend(bone, axis, deg, f.player.lying);      // arms in, and the head turned to the room
  // the right arm comes up with the apple while it's carried (D-023), and the hand closes round it (D-161)
  P.holds = YOU.holdsApple(TRY?.hands, f.player.holding, P.handClock = (P.handClock || 0) + dt);
  P.carry = YOU.closing(P.carry, P.holds, dt); const held = P.carry * P.carry * (3 - 2 * P.carry);
  if (held > 0) P.player.hold(CARRY.bones, held);
  const hand = YOU.handTurn(P.player.grips, '.R', held); if (hand) P.player.hold(hand, 1);
  if (f.player.rest) { game.neck = PILLOW[P.player.style] || 0; P.player.settle(f.player.rest.f, f.player.rest.weight); }      // down in the grass (2.15)
  if (f.player.carry) P.player.settle(f.player.carry.f, f.player.carry.weight);      // both arms round the little one (2.16)
  P.angler?.set(f.angler.pos, f.angler.quat);
  expecting(f, dt);
  P.angler?.show(f.angler.show && !P.due.angler);
  if (P.angler) drawAngler(f, dt);
  if (P.gardener) drawGardener(f, dt);
  if (P.juniper) drawJuniper(f, dt);
  const Bd = f.birdsong;
  const herSeen = Bd.show && !P.due.birdsong; P.bird?.show(herSeen);
  // coming into view she is already in her pose; seen, she sits down or gets up as it happens
  if (P.moves) drawHer(Bd, dt, herSeen);
  P.birdSeen = herSeen;
  if (P.button) drawButton(f.button);
  if (!away) P.telescope.set(f.telescope.pos, f.telescope.quat);
  drawRing(f, dt); drawSpot(f);
  // hatchling: the group carries position, turn and squash; ears and eyes move inside it
  const H = f.hatchling, S = standIn(H.stage), hs = H.scale.map(x => x * S);   // a stand-in hatchling is drawn bigger for the stage it stands in for
  P.hatch.set(H.pos, H.quat, hs);
  P.creature?.marmalade?.(!!H.marmalade);      // both are put on while they're indoors, out of sight
  if (P.creature) P.creature.show(!H.hidden); else P.hatch.show(!H.hidden);
  if (!away) { drawOpening(f); drawOrchard(f); drawHome(f); }
  if (P.creature) {
    // the bunny's hop, the bear's step and the fox's trot are their own, so they start from the ground instead of the small lift the others bob along on
    const wading = HOST === 'web' && P.creatureBones.felt === 'budling-axolotl' && TRY?.move === 'paddle' && !indoors && !H.hidden && afloat(f.player.pos);
    if (wading) P.creature.set(...wading, hs);
    else P.creature.set(P.creatureBones.hops && H.bounce && !reduced() ? v.sub(H.pos, v.mul(v.norm(H.pos), H.bounce)) : H.pos, HOST === 'web' && P.creatureBones.planted ? H.level : H.quat, hs);
    drawBuds(H.stage !== 'hatchling' && !H.hidden, H.t, H.glad);
    P.mouthApple?.show(H.holding === 'apple' && !H.hidden);
    const trail = trails.world.step(H.carried ? f.player.quat : H.quat, dt, reduced() || H.hidden);   // the frills trail its turns
    const C = H.carried, how = { t: H.t, moving: H.moving, asleep: H.asleep || H.dozing, hurry: H.hurry, eyes: H.eyes, ears: H.ears, delight: H.glad, wiggle: H.wiggle, reduced: reduced(), tail: P.creatureTail, trail, speed: H.speed, tucked: H.mode === 'tucked' || f.cushion?.blanket > 0.02, stretch: H.stretch, cheer: H.cheer, rock: H.rock, drowsy: H.drowsy, paw: H.paw, lounge: H.lounge, pounce: H.pounce, swish: H.swish, ...(HOST === 'web' ? { carry: H.carry, peek: H.peek, flare: H.flare, nod: H.nod, tall: H.tall, spring: H.spring, twitch: H.twitch, rise: H.rise } : {}), expression: H.feeling || undefined, ...chosen(H.t), ...(wading ? { paddle: H.t, moving: false, asleep: false, carry: 0, nod: null } : {}) };
    let pose = creaturePose(P.creatureBones, how);
    if (C) pose = { ...settled(pose, P.creatureStill ||= creaturePose(P.creatureBones, AS_FITTED), C.hold, C.f.k, CHIN[P.creatureFamily]), air: C.air };
    if (H.rests) pose = settled(pose, P.creatureStill ||= creaturePose(P.creatureBones, AS_FITTED), H.rests.hold(), H.rests.k, 1);
    if (C || P.creatureUp) { const s = P.creature.entity.findByName('shade'); if (s) s.enabled = !C || shadeUnder(C.f) > 0.02; P.creatureUp = !!C; }      // no shade under one that's in the air
    if (P.player.entity) P.player.meets = C && C.f.k > 0.5 ? leaning : null;
    if (HOST==='web' && (game.invite?.phase || brushSoon)) {
      const c=P.creature, pos=H.pos.slice(), q=(P.creatureBones.planted?H.level:H.quat).slice();
      P.restoreCreature=()=>{
        if (P.creature!==c) return;
        c.pose(pose.turns,[P.creatureBones.chest,pose.chest],pose);
        c.set(pos,q,hs);
      };
    }
    P.creature.pose(pose.turns, [P.creatureBones.chest, pose.chest], pose);
    for (const [n, pin] of P.creatureEyes || []) n.local(pin.p, pin.r, [1, pose.eyes, 1]);
    for (const [n,pin] of P.creatureMouths || []) n.local(pin.p,pin.r,[pose.mouthWidth,1,1]);
    if (HOST === 'web' && P.playStone && P.grip && pose.held > 0) {   // from the grass into his paws, and back
      if (pose.stone) P.grip.local(v.mul(pose.stone, 1 / P.creatureRides));   // the axolotl's pose says where it is
      const at = P.grip.entity.getPosition(), up = v.norm(H.pos);
      P.playStone.set(v.lerp(P.stoneAt[0], v.sub([at.x, at.y, at.z], v.mul(up, 0.15 * 0.23)), pose.held), H.level);
    }
  }
  if (HOST === 'web') {
    const holder = !indoors && f.reflection != null && !H.hidden && P.creature?.entity;
    if (P.imprint && P.imprint.holder !== holder) { P.imprint.destroy(); P.imprint=null; }
    if (holder) (P.imprint ??= impression(holder)).sync(f.reflection);
  }
  P.eyes.local(P.H.eyesAt, null, [1, Math.max(0.1, H.eyes), 1]);
  P.earL.local([-P.H.earAt[0], P.H.earAt[1], P.H.earAt[2]], quatMul(quatAxis([0, 0, 1], 0.22 + H.ears[0] * 0.5), quatAxis([1, 0, 0], -0.18 - H.ears[0] * 0.3)));
  P.earR.local(P.H.earAt, quatMul(quatAxis([0, 0, 1], -0.22 - H.ears[1] * 0.5), quatAxis([1, 0, 0], -0.18 - H.ears[1] * 0.3)));
  // frog, ripples, rod and line
  if (P.pond) drawFrog(f.frog, f.camera.pos);
  const simple = f.frog.visible && !P.pond && !P.due.frog; P.frog.show(simple);
  if (simple) { P.frog.set(f.frog.pos, f.frog.quat); P.throat.local(P.F.throatAt, null, [f.frog.puff, f.frog.puff, f.frog.puff]); }
  if (!away) P.ripples.forEach((r, i) => { const x = f.frog.ripples[i]; r.show(!!x && f.frog.visible); if (x && f.frog.visible) { r.set(x.pos, x.quat, [x.scale, 1, x.scale]); r.brightness(x.alpha * 0.8); } });
  if (!P.angler) for (const n of [P.rod, P.line, P.float]) n.show(false);
  // glows face the camera and grow toward dusk
  if (!away) f.halos.forEach((h, i) => {
    const toCam = v.norm(v.sub(f.camera.pos, h.pos)), side = Math.abs(toCam[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const s = h.size * (0.4 + f.sky.glow * 0.7);
    P.halos[i].show(s > 0);
    if (s <= 0) return;
    P.halos[i].set(h.pos, basisQuat(toCam, tangent(side, toCam)), [s, 1, s]);
    P.halos[i].brightness(0.25 + f.sky.glow * 0.55);
  });
  if (!away) P.flies.forEach((n, i) => { const x = f.fireflies[i]; n.show(!!x); if (x) { n.set(x.pos); n.brightness(x.bright * 1.6); } });
  if (f.treesChanged) f.trees.forEach((k, i) => trees.fade(i, k));
  const from = window.__wsh.debugCam || (!indoors && game.tripod) || f.camera, c = photo ? photo.through(from, f, dt, R.aspect) : from;  // a fixed camera for local layout checks only
  const inspect = (liveDrawer?.height || !indoors && testLens?.door) && !photo?.on;
  const lens = snapshot || inspect ? testLens.frame(c, f, P, liveDrawer?.folk, R.aspect) : c;
  // The game fades trees for its play camera. The outfit orbit may be inside a different crown.
  if (snapshot?.outfit) for (const i of treesInTheWay(v.norm(f.player.pos), lens.pos, [lens.target, f.player.pos])) trees.fade(i, 0);
  // Keep the seated silhouette through distance culling while the last
  // rendered lens can still see it, including a locked Test room camera.
  P.dockInView = !indoors && dockInView(lens, f.angler.pos, R.aspect, lens.fov || R.wide);
  R.setCamera(lens.pos, lens.target, lens.up, lens.fov, inspect ? [0, liveDrawer.height / innerHeight] : null); P.player.entity && R.under(P.player, !f.player.lying && !inThere && !(f.player.rest?.f.lying > 0.3));
  if (!indoors) { P.waymarks?.step(dt, reduced()); if (P.moonGarden) { moonGardenTry(dt); P.moonGarden.step(dt, { late: f.sky.glow > 1.08, quiet: reduced() }); } }
  // The flared skirt sits proud of the quilt over her knees. Allow room only for this cut.
  const quilt = indoors ? (room.bed?.quilt || 0) * (['golden-pinafore', 'embroidered-cardigan'].includes(P.player?.dressed) ? 1.22 : 1) : 0;
  P.cottage?.step(dt, { hour: HOST === 'web' && doorSwing() || TRY?.house || (f.sky.glow > 0.8 ? 'twilight' : 'day'), waiting: !!TRY?.mailbox, mailbox: TRY?.mailbox === 'open', cupboard: TRY?.cupboard === 'open', glow: f.sky.glow > 0.3 ? Math.min(1, f.sky.glow) : 0.25, stage: indoors ? { roof: room.roof } : null, bed: quilt, breath: indoors ? room.bed?.breath || 0 : 0, tea: indoors ? room.tea : null, washroom: indoors && room.washroom, ajar: indoors ? room.ajar : f.action?.id === 'door' && game.rooms.open, quiet: reduced() });
  const s = f.sky; if (!indoors) P.nest?.step(dt, { ...f.nest, tilt: f.telescope.tilt, glow: s.glow, damp: f.weather?.damp || 0, quiet: reduced() });
  if (f.weather) R.weather.step(dt, { ...f.weather, eye: c.pos, cold: SEASON === 'winter', still: reduced() });
  R.setLight({ dir: f.lightDir, focus: f.focus, color: s.sunColor, intensity: s.sunIntensity, ambient: s.ambientColor, ambientIntensity: s.ambientIntensity, glow: s.glow, lamps: f.halos.filter(h => h.size > 0).map(h => h.pos) });
  R.air(s.sky[2], indoors ? 0 : Math.min(1, Math.max(0, (RADIUS + 9 - v.len(c.pos)) / 4)));
  if (indoors) R.room.light(Math.min(1, Math.max(0, (s.glow - 0.5) / 0.5)));
  skyCss(s);
  ambientPatch.show(!reduced() && (SEASON !== 'summer' || s.stars > 0.25));
  if (!reduced()) {
    const t = H.t;
    ambientPatch.set([0.10*Math.sin(t*0.52),0.08*Math.sin(t*0.73),0]);
  }
  if (P.inGrass !== !!f.rest) $('game').classList.toggle('resting', P.inGrass = !!f.rest);
  drawClouds(indoors ? null : f.rest, s, dt, reduced());
  drawCosmos(s.stars, game.camera.view === 'planet', visitDate.getTime(), nearFull);
  audio.night((s.hour - 18.4) / 2);
  actionButton(f.action); placeRemark();
}
let lastSky = '';
function skyCss(s) {
  const key = s.sky.join() + Math.round(s.stars * 20);
  if (key === lastSky) return; lastSky = key;
  $('game').style.setProperty('--sky', `linear-gradient(180deg,${s.sky[0]} 0%,${s.sky[1]} 36%,${s.sky[2]} 66%,${s.sky[3]} 100%)`);
  $('stars').style.opacity = s.stars;
}
let lastAction = '';
function actionButton(a) {
  if (HOST === 'web') {
    const kind=a?.id?.startsWith('play:') && game.invite?.kind, close=CLOSE[kind];
    offer=close && !broken[kind] && TRY?.pebble!=='garden' && parts.creature && parts.rug && close.ready() && available() && game.invite.offer();
    if (offer) a={...a,label:close.label};
  }
  const key = a ? a.id + a.label : '';
  if (key === lastAction) return; lastAction = key;
  $('action').hidden = !a;
  if (a) { $('action').textContent = a.label; $('action').dataset.id = a.id; }
}

// the tea's second button, and the ring over the cup: hold it to pour, or tap it and it pours by itself
let pouring = 0, held = 0, teaStep = '';
function teaButtons(f) {
  const a = f?.also, t = f?.tea, on = !!t && t.step === 'pour', el = $('pour'), b = $('also'); if (b.hidden !== !a) { b.hidden = !a; if (a) b.textContent = a.label; }
  if (teaStep !== (t?.step || '')) { teaStep = t?.step || ''; if (TEA_TEXT[teaStep]) showCaption(TEA_TEXT[teaStep]); }
  const q = on && project(f.camera, f.camera.fov || R.wide, R.aspect, t.cup); if (el.hidden === !!q) el.hidden = !q; if (!q) { pouring = 0; return; }
  const W = $('game').clientWidth, H = $('game').clientHeight; el.style.transform = `translate(${Math.round(Math.max(50, Math.min(W - 50, q[0] * W)))}px,${Math.round(Math.max(50, Math.min(H - 50, q[1] * H)))}px)`; el.style.setProperty('--poured', t.poured.toFixed(3));
}
// ---------- events from the game: cards, captions, sounds, saves ----------
let hintCard = null, captionTimer = 0;
function handleEvents() {
  // someone speaking comes first, so that whatever else happened just then waits for them to finish
  const evs = game.events.splice(0).sort((a, b) => (b.type === 'say') - (a.type === 'say'));
  for (const e of evs) {
    if (e.type === 'save') { savePending = clock + 0.3; pocketState(); }
    else if (e.type === 'sound') playCall(e.name, { gain: e.gain, delay: e.delay, muffled: e.muffled, ready: e.ready, stop: e.stop });
    else if (e.type === 'say') speech.show(e);
    else if (e.type === 'remark') setTimeout(() => showRemark(e), (e.delay || 0) * 1000);
    else if (e.type === 'caption') { if (game.button?.st.ask && e.from !== 'button') continue;   // one voice at a time
      if (e.delay) setTimeout(() => showCaption(e.text), e.delay * 1000); else showCaption(e.text); }
    else if (e.type === 'hint') setTimeout(() => showHint(e.text), (e.delay || 0) * 1000);
    else if (e.type === 'discovery') setTimeout(() => showDiscovery(e), (e.delay || 0) * 1000);
    else if (e.type === 'diary') setTimeout(() => showDiary(e.text), (e.delay ?? 1.6) * 1000);
    else if (e.type === 'end') showEnd(e);
    else if (e.type === 'indoors') enterCottage(e);
    else if (e.type === 'eyepiece') showEyepiece(e);
    else if (e.type === 'meet') setTimeout(() => showMeet(e), (e.delay || 0) * 1000);
    else if (e.type === 'chart') { if (garden.charts && garden.birth) openChart(garden, { aspect: e.aspect }); }
    else if (e.type === 'pet') (game.carrying ? offerArms : offerCloser)();
    else if (e.type === 'ask') setTimeout(() => offerButton(e), 900);
    else if (e.type === 'bond') setTimeout(() => showBondCard(e), (e.delay || 0) * 1000);
    else if (e.type === 'portrait') takePortrait(e.stage);
    else if (e.type === 'tucked') setTimeout(() => showTucked(e), (e.delay || 0) * 1000);
    else if (e.type === 'night') showNight(e);
  }
}
// ---------- Look Closer (design 9, D-025) ----------
// What the charts gave the little one, each part traced to what made it. The local-only wsh-look override
// (a JSON look) is for layout and colour checks.
function lookNow() {
  try { const o = !TRY && localStorage.getItem('wsh-look'); if (o) return JSON.parse(o); } catch {}
  // the hatchling's saved profile (D-030); before it hatches, the one its charts will give it
  return garden.hatched?.profile || (garden.charts?.a && garden.charts?.b ? lookOf(traits(garden.charts)) : null);
}
let carryingReady = null;
let closerOffer = null, closerOfferedAt = -1e9, lastFrame = null;
// Tapping the little one brings up a small card of things to do with it (founder, December 9, 2026):
// Look closer and Admire for now. A tap anywhere else puts it away, and so does walking off or waiting.
function offerCloser() {
  if (speech.open || !garden.charts?.a || !garden.birth || spot.open || closerOffer || performance.now() - closerOfferedAt < 1200) return;
  closerOfferedAt = performance.now();
  const name = garden.hatched?.name || 'your hatchling';
  const el = closerOffer = card('closer-offer', `<p>${esc(name)} sits still for you a moment.</p><div class="row"><button class="primary" data-look>Look closer</button><button data-admire>Admire</button>${game.canCarry ? `<button data-up>${esc(CARRYING.buttons.up)}</button>` : ''}${brushable() ? `<button data-brush>${esc(BRUSHING.button)}</button>` : ''}${game.canRest ? `<button data-rest>${esc(RESTING.buttons.down)}</button>` : ''}</div>`);
  el.onclick = ev => { if (ev.target.closest('[data-look]')) openCloser(); else if (ev.target.closest('[data-admire]')) game.act('admire'); else if (ev.target.closest('[data-up]')) game.act('carry:up'); else if (ev.target.closest('[data-rest]')) game.act('rest:down'); else if (ev.target.closest('[data-brush]')) brushSoon = true; else return; dropOffer(); };
  setTimeout(() => { if (closerOffer === el) dropOffer(); }, 9000);
}
// The same card when it's in your arms, or beside you indoors: the one thing there is to do about it
function offerArms() {
  if (speech.open || spot.open || closerOffer) return; const name = garden.hatched.name, B = CARRYING.buttons, set = indoors && liftable();
  if (indoors ? !set : game.carrying?.c.phase !== 'held') return;
  const el = closerOffer = card('closer-offer', `<p>${esc(CARRYING[indoors ? 'beside' : 'card'](name))}</p><div class="row"><button class="primary" data-do>${esc(indoors ? B.up : B.down)}</button></div>`);
  el.onclick = ev => { if (!ev.target.closest('[data-do]')) return; dropOffer(); if (indoors) rooms.lift(set, garden.hatched.stage === 'budling'); else game.act('carry:down'); };
  setTimeout(() => { if (closerOffer === el) dropOffer(); }, 8500);
}
// How they're carried (2.16), fetched once the garden's yours. Until it's here nobody offers to pick anybody up
let carryMoves = null;
const fetchCarrying = () => Promise.all(['carrying-hatchlings', ...(HOST === 'web' ? ['carrying-budlings'] : [])].map(k => fetchFile(k).then(unpackCarrying))).then(([hatchling, budling]) => { carryMoves = { hatchling, budling }; if (game) game.carryMoves = carryMoves; }).catch(err => console.error(err));
const liftable = () => rooms.canLift ? carryMoves?.[garden.hatched?.stage || 'hatchling']?.[garden.hatched?.family] : null;
// Tapping Button: at most one small question for him, and a closer look. He keeps his own hours, so it goes when he does
function offerButton(e) {
  if (speech.open || spot.open || closerOffer) return;
  const q = BUTTON.questions[e.kind];
  const el = closerOffer = card('ask', `<div class="row">${q ? `<button class="primary" data-ask="${esc(e.kind)}">${esc(q)}</button>` : ''}<button data-look>Look closer</button></div>`);
  el.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; dropOffer(); if (b.dataset.ask) game.act('button:' + b.dataset.ask); else openCloser('button'); };
  setTimeout(() => { if (closerOffer === el) dropOffer(); }, 8500);
}
// Tapping yourself: a closer look, and nothing else to choose
function offerYou() {
  if (speech.open || spot.open || closerOffer) return;
  const el = closerOffer = card('ask', '<div class="row"><button data-look>Look closer</button></div>');
  el.onclick = ev => { if (!ev.target.closest('button')) return; dropOffer(); openCloser('player'); };
  setTimeout(() => { if (closerOffer === el) dropOffer(); }, 8500);
}
function dropOffer() { closerOffer?.remove(); closerOffer = null; }
addEventListener('pointerdown', e => { if (closerOffer && !closerOffer.contains(e.target)) dropOffer(); }, true);
// The stage (D-031): the evening pauses and the little one sits on a felt rug in a pool of light,
// parchment by day and indigo at night. Drag turns it, a pinch or the views go from full body to face,
// and its field notes sit beside it. The stage stands well away from the planet, on its own layer.
const SPOT = { at: [0, 40, 0] };
const spot = { open: false, who: '', yaw: 0, tYaw: 0, zoom: 0, tZoom: 0, t: 0, wiggle: 0, eyes: 1, blinkAt: 0, ears: [0, 0], earT: [0, 0], pointers: new Map(), pinch: 0, moved: 0, lift: 0, tLift: 0, rings: null, seen: null, look: 0, part: null, cloth: null, dark: false, frame: null };
// Button, on her hat, at one of his spots or in the air between them. Only the picture knows where her hat is just now:
// he stands level on it whichever way she bows, and turns with her.
// the pond frog on its lily, a little forward of the flower so its hind feet clear the petals
function drawFrog(f, eye) {
  // drawn once too small to see when it arrives, so dusk doesn't stutter; and not at all while the world is in the way
  const P = parts, far = Math.max(eye ? v.len(eye) : 0, RADIUS), beyond = !eye || Math.acos(clamp(v.dot(eye, f.pos) / (far * v.len(f.pos)), -1, 1)) > Math.acos(RADIUS / far) + 0.28;
  if (P.pondWarm > 0) { P.pondWarm--; P.pond.show(true); P.pond.set(f.pos, f.quat, [0.001, 0.001, 0.001]); return; }
  P.pond.show(f.visible && !beyond); if (!f.visible || beyond) return;
  const { p, z, turn } = POND.now({ t: f.t, away: f.away, sang: f.sang, calm: reduced() }), { turns, chest, more } = POND.rig(P.pondX, p);
  P.pond.pose(turns, chest, more); P.pond.set(v.add(f.pos, v.mul(f.ahead, POND.AHEAD + z * POND.SIZE)), quatMul(f.quat, quatAxis([0, 1, 0], turn)));
}
function drawButton(b) {
  const P = parts; P.button.show(b.show); P.pebble.show(b.show); if (!b.show) return;
  P.pebble.set(b.pebble.pos, b.pebble.quat);
  const place = a => { if (a !== 'hat') return a; const { pos, ahead } = P.bird.crown(perch()), n = v.norm(pos); return { pos: v.add(pos, v.mul(n, STITCH(SEASON))), quat: basisQuat(n, tangent(ahead, n)) }; };
  const a = place(b.from), at = b.to ? along(a, place(b.to), b.k) : a;
  let pose = b.pose;
  if (HOST === 'web' && P.lookButton && !photo?.on) {
    const k = P.lookButton;
    pose = { ...pose, hy: pose.hy * (1-k) + k * glance(at, game.frame.player.pos), hz: pose.hz * (1-k) + .34*k };
  }
  const { turns, chest, more } = rig(P.buttonX, HOST === 'web' && photo?.state.gazing === 'button' ? { ...b.pose, hy:glance(at,photo.state.base.pos) } : pose);
  more.shade = b.shade; P.button.pose(turns, chest, more); P.button.set(at.pos, at.quat);
  if (TRY) P.buttonTrial = at;
  game.button.seen(v.add(at.pos, v.mul(v.norm(at.pos), 0.13)));
}
// the Angler: his clip, his face, and the rod in his hand with its line out to the cork, or caught on his button
const stretch = (node, from, to) => { const d = v.sub(to, from), l = v.len(d); node.set(from, quatFromY(v.mul(d, 1 / (l || 1))), [1, l, 1]); };
function drawAngler(f, dt) {
  const P = parts, A = f.angler, him = P.angler, lively = !reduced(); for (const n of [P.rod, P.line, P.float]) n.show(A.show && A.fishing);
  if (!A.show) { P.rodDown = null; P.dangle.show(false); return; }
  const fresh = P.rodDown == null, timed = A.clip === 'MakeRoom' || A.clip === 'Lift', fishing = A.clip === 'Lift' ? 0.3 : 0.5;
  const lap = HOST === 'web' && him.lapLine && A.lap;
  if (lap) { const c = lively || lap.held || lap.clip === 'LapRoom' ? lap.clip : 'LapRest'; him.play(c, 1, lap.at / him.durations[c] % 1, fresh ? 0 : 0.6); him.lapLine(true); }
  else him.play(A.clip, 1, A.clip === 'Sit' ? 0.9995 : timed ? A.at / him.durations[A.clip] : fresh ? 0 : null, fresh ? 0 : fishing);
  him.live(dt, { lively, act: photoAct('angler', A, { ...birdPose({ face: A.face, talk: A.talk, t: A.t }, { lively }), yaw: A.yaw || (HOST === 'web' && P.lookAngler && !photo?.on ? P.lookAngler * clamp(glance(A, f.player.pos)*57.3,-30,30) : 0) }) });
  // Ease each hand separately so the left can plant on the bench and
  // return to his knee, even when the schedule changes mid-scoot.
  if (!lap) for (const side in REST_ARMS) {
    const rest = !A.fishing && !(side === 'L' && A.clip === 'MakeRoom') ? 1 : 0;
    const key = 'rest' + side, k = fresh || !lively ? rest : P[key] + clamp(rest - P[key], -2 * dt, 2 * dt);
    P[key] = k;
    if (k) him.hold(REST_ARMS[side], smooth(k));
  }
  if (!A.fishing) { P.rodDown = 0; P.dangle.show(false); return; }
  const want = A.clip === 'Button' ? 1 : 0; P.rodDown = fresh ? want : P.rodDown + clamp(want - P.rodDown, -dt * 2.2, dt * 2.2);
  const rod = rodAt(him.bone(ROD.bone), A, P.rodDown), k = smooth(P.rodDown); P.rod.set(rod.pos, rod.quat); game.rodAt(rod.pos, rod.tip);      // so the view from the bench can keep it off people's faces
  const up = v.norm(A.pos), snag = him.bone(BUTTON_AT.bone, BUTTON_AT.p).pos, hang = corkAt(snag, A);
  const cork = v.lerp(f.rod.float, hang, k); P.float.set(cork, f.rod.floatQuat, [0.7, 0.7, 0.7]); P.dangle.show(k > 0.5);
  // one line all the way: tip to cork, or tip to button and on down to the cork
  if (k > 0.5) { stretch(P.line, snag, rod.tip); stretch(P.dangle, v.add(cork, v.mul(up, 0.1)), snag); } else stretch(P.line, v.add(cork, v.mul(up, 0.1)), rod.tip);
}
// The Gardener, and what they're using. The tools stay where they were put down, and go where the clip takes them while it plays
function drawGardener(f, dt) {
  const P = parts, G = f.gardener, them = P.gardener, seen = !!G.show && !indoors && !!P.moonGarden, lively = !reduced(); them.show(seen); P.tools.show(seen && them.whole()); if (!seen) { P.gardenerSeen = false; return; }
  const fresh = !P.gardenerSeen; P.gardenerSeen = true; them.set(G.pos, G.quat);
  them.play(G.clip, 1, Math.min(0.9995, G.at / them.durations[G.clip]), fresh ? 0 : 0.45); them.live(dt, { lively, act: photoAct('gardener', G, gardenerAct(G, lively)) });
  for (const n in TOOLS) P.tools.set(n, toolAt(P.tools.paths, n, G)); P.tools.pour(dt, MOON_GARDEN.n, { wet: G.clip === 'Water' && them.whole() });
}
// Juniper, and the twig they get out of a pocket when there are branches to think about
function drawJuniper(f, dt) {
  const P = parts, J = f.juniper, them = P.juniper, seen = !!J.show && !indoors, lively = !reduced(); them.show(seen); if (!seen) { P.juniperSeen = false; return; }
  const fresh = !P.juniperSeen; P.juniperSeen = true; them.set(J.pos, J.quat); P.twig.show(!!J.twig);
  them.play(J.clip, 1, Math.min(0.9995, J.at / them.durations[J.clip]), fresh ? 0 : 0.4); them.live(dt, { lively, act: photoAct('juniper', J, juniperAct(J, lively)) });
}
const juniperAct = (J, lively) => { const a = birdPose({ face: TRY?.juniperface || J.face, talk: J.talk, t: J.t }, { lively }); a.yaw += J.yaw; return a; };
const gardenerAct = (G, lively) => { const a = birdPose({ face: TRY?.gardenerface || G.face, talk: G.talk, t: G.t }, { lively }); a.yaw += G.yaw; return a; };
// the test room's two movements that would otherwise be over in a moment, played again and again
let gardenAgain = 0;
function moonGardenTry(dt) {
  if (liveBed) {
    const row = game.flowerBed(), m = parts.moonGarden;
    if (parts.flowers === row) return;
    const before = parts.flowers;
    parts.flowers = row;
    if (before && row.stages.every((s,i) => s === before.stages[i] && row.dyes[i] === before.dyes[i])) return;
    m.grow(row.stages, row.dyes);
    if (before) row.stages.forEach((s,i) => {
      if (s === 1 && before.stages[i] !== 1) m.settle(i);
      if (s >= 4 && before.stages[i] === 3) m.openBud(i, s);
    });
    return;
  }
  const what = TRY?.gardenMotion; if (what !== 'open' && what !== 'settle' || reduced() || (gardenAgain -= dt) > 0) return;
  gardenAgain = 5; const row = growing(TRY); parts.moonGarden.grow(row); row.forEach((s, i) => { if (s) parts.moonGarden[what === 'open' ? 'openBud' : 'settle'](i); });
}

// Mrs. Birdsong's second body: her own movements by their own clock, with her needles, her knitting or her book where her hands
// are. They go down on her knees while both hands are at her cuff
function drawHer(Bd, dt, seen) {
  const P = parts, her = P.bird, lively = !reduced(), shown = TRY?.bird ? birdTry(clock) : { act: Bd.act, cuffOut: Bd.cuffOut }, pick = birdHeld?.[0] ?? TRY?.bird;
  if (!seen || !P.bird.whole()) { for (const k in P.lap) P.lap[k].show(false); return; }
  const act = birdPose(shown.act || undefined, { lively, cuffOut: shown.cuffOut }), busy = !!(act.point || act.fix || her.now.point || her.now.fix);
  if (HOST === 'web' && P.lookHer && !photo?.on && !busy) {
    const k = P.lookHer, listen = birdPose({ gesture:'listen', t:2 });
    act.lens = k * listen.lens; act.pitch = k * listen.pitch; act.up = k * listen.up;
    act.yaw = k * glance(Bd, game.frame.player.pos)*57.3;
  }
  const M = P.moves(Bd, dt, { fresh: !P.birdSeen, lively, busy, choice: pick === 'Hat' || pick === 'Greeting' ? pick : '' });
  her.set(Bd.pos, Bd.quat); her.play(M.clip, 1, M.at / her.durations[M.clip], M.fade); her.live(dt, { lively, act: photoAct('birdsong', Bd, act) });
  const lap = M.held ? HER.inHerLap(M.held, M.at, her.now.fix || 0) : {};
  for (const k in P.lap) { const t = lap[k]; P.lap[k].show(!!t); if (t) P.lap[k].set(v.add(Bd.pos, HER.turned(Bd.quat, t.pos)), quatMul(Bd.quat, t.quat)); }
}
const perch = () => HER.PERCHES[SEASON];
// the test room's choice for Mrs. Birdsong: a face held, or a gesture over and over with a rest between
let birdHeld = null;   // local checks stop her at one moment: __wsh.tryBird('mend', 3)
function birdTry(t) {
  const c = birdHeld?.[0] ?? TRY.bird, g = GESTURES[c]; if (c === 'cuffOut') return { act: null, cuffOut: true };
  if (!g) return { act: { face: c } };
  const at = birdHeld?.[1] ?? t % (g.seconds + 2); return { act: at < g.seconds ? { gesture: c, t: at } : null };
}
// The test room can set the grown axolotl down in the pond to paddle where he is, while you're near enough to watch. It's only for looking: in the garden he stays ashore
const afloat = near => { const n = DOCK.at(-0.1, -2.05); return dist(v.norm(near), n) < 9 && [v.mul(n, RADIUS + 0.046), basisQuat(n, tangent(v.sub(DOCK.at(1.5, 1.2), n), n))]; };
// a feeling or a move chosen in the test room, held or played over and over
function chosen(t) {
  if (!TRY) return null;
  return { ...(TRY.mood ? { expression: TRY.mood } : {}), ...(TRY.move && TRY.move !== 'paddle' ? { [TRY.move]: TRY.move === 'stretch' ? (t % 6 < 0.2 ? 1.6 : 0) : TRY.move === 'lounge' || TRY.move === 'carry' ? true : TRY.move === 'tall' ? t : TRY.move === 'peek' || TRY.move === 'twitch' || TRY.move === 'flare' || TRY.move === 'pounce' || TRY.move === 'swish' ? t % 8 - 1 : t % 6 - 1 } : {}) };
}
const mixHex = (a, b, k) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - k) + parseInt(b.slice(1 + i, 3 + i), 16) * k).toString(16).padStart(2, '0')).join('');
function openCloser(who = '') {
  if (spot.open) return;
  liveDrawer?.hide();
  if (who === 'player' ? !parts.player?.grips || lastFrame?.player.hidden || !game.act('closer:preview') : who === 'juniper' ? !parts.juniper || !game.act('closer:preview') : who === 'gardener' ? !parts.gardener || !game.act('closer:preview') : who === 'angler' ? !lastFrame?.angler.show || !parts.angler?.live || !game.act('closer:preview') : who === 'birdsong' ? !parts.bird?.live || !game.act('closer:preview') : who === 'button' ? !parts.button || !game.act('button:closer') : !parts.creature || !garden.charts?.a || !garden.birth || !game.act(spot.preview || TRY ? 'closer:preview' : 'closer:open')) return;
  spot.who = who; spot.tapped = -9; $('spot-stage').setAttribute('aria-label', (who === 'player' ? 'You, on a felt rug. Drag to turn round.' : who === 'juniper' ? 'Juniper on a felt rug. Drag to turn them round.' : who === 'gardener' ? 'The Gardener on a felt rug. Drag to turn them round.' : who === 'angler' ? 'The Angler on a felt rug. Drag to turn them round.' : who === 'birdsong' ? 'Mrs. Birdsong on a felt rug. Drag to turn her round.' : who ? 'Button on a felt rug. Drag to turn him round.' : 'Your hatchling on its rug. Drag to turn it round.') + ' Pinch, scroll or use the views to come closer.');
  closerOffer?.remove(); closerOffer = null;
  R.lens.look(null); $('game').classList.add('spot');
  hangCloth(spot.cloth ?? ((lastFrame?.sky?.stars ?? 0) > 0.5 ? 'night' : 'day'));
  Object.assign(spot, { open: true, wiggle: 0, eyes: 1, blinkAt: 2, rings: null, seen: null, look: 0, part: null });
  spotView('full', true);
  renderNotes();
  $('spotlight').hidden = false; $('closer-body').scrollTop = 0; $('spot-stage').focus({ preventScroll: true });
  if (who === 'player') { const you = parts.player; spot.taps = 0; spot.left = [you.state.current, YOU.partWay(you.state, you.durations, YOU.ONCE)]; you.hold(YOU.handPose('.R', 0), 1); parts.heldApple.show(false); }
  else playCall(who || 'trill', { mood: 'greeting' });      // nobody has given you a voice yet
}
// the studio's backdrop: parchment or indigo. It starts as whichever suits the hour, and the button swaps it
const CLOTHS = { day: ['#fff7e6', '#f3e7cf', '#e3d2b6'], night: ['#4c4a84', '#2f2d5a', '#201e42'] };
function hangCloth(which) {
  const [a, b, c] = CLOTHS[which]; spot.dark = which === 'night'; R.stage.show(true, which);
  $('game').style.setProperty('--spotbg', `radial-gradient(ellipse 70% 46% at 50% ${innerWidth > innerHeight ? 50 : 30}%,${a} 0%,${b} 58%,${c} 100%)`); $('spot-cloth').setAttribute('aria-label', spot.dark ? 'Change to the parchment backdrop' : 'Change to the indigo backdrop'); $('spotlight').classList.toggle('dark', spot.dark);
}
function paintCloth(g, w, h) {
  g.save(); g.scale(w, h); const r = g.createRadialGradient(0.5, 0.45, 0, 0.5, 0.45, 0.78), [a, b, c] = CLOTHS[spot.dark ? 'night' : 'day']; r.addColorStop(0, a); r.addColorStop(0.58, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, 1, 1); g.restore();
}
// a portrait to keep, four by five, from the same side and as close as you've gone. What's behind them goes a little soft
async function sitting() {
  if (spot.busy || print.up || !spot.frame) return; spot.busy = true; audio.play('tap');
  try {
    const { floor, face } = spot.frame, C = studio({ who: spot.rings, face, part: [0.02, 0.03, 0.98, 0.97], aspect: 0.8, zoom: spot.zoom, lift: spot.lift }), H = Math.round(R.stats().height * 0.6);
    R.setCamera(v.add(C.pos, floor), v.add(C.target, floor), C.up, C.fov, C.shift); const s = await take(R, { focus: studioFocus(C.away, face, C.fov), paint: paintCloth, sky: 'cloth ' + spot.dark, stage: true, part: spot.part }, [Math.round(H * 0.8), H]); spot.last = s; print.show(s.blob);
  } catch (err) { console.error(err); showCaption('The picture didn’t come out. Try once more.'); } finally { spot.busy = false; }
}
let rug;
function canSit() {
  const w = rooms.walker;
  return indoors && !moving && !photo?.on && !spot.open && !rooms.auto && !rooms.cam.nook &&
    !w.seat && !w.bed && !rooms.arms && !rooms.pet.bed && w.floor === 'ground' && Math.hypot(w.x, w.z - .65) < 1.65 &&
    rooms.pet.on && !rooms.pet.nap && !game.frame.hatchling.asleep && game.stage === 'hatchling' && parts.creature;
}
function openRug() {
  if (!canSit()) return;
  clearTimeout(tapped); tapped = null; dropStick(); liveDrawer?.hide();
  $('game').classList.add('spot');
  hangCloth((lastFrame?.sky?.stars ?? 0) > .5 ? 'night' : 'day');
  Object.assign(spot, {open:true, who:'rug', yaw:0, eyes:1, rings:null, seen:null, look:0, part:null});
  spotView('full', true);
  $('spotlight').hidden = false;
  rug = sitTogether({garden, trial:TRY?.rug, box:$('spotlight'), notes:$('closer-body'), close:closeCloser, chart:openChart});
}
function closeCloser() {
  if (!spot.open) return;
  spot.open = false; spot.pointers.clear();
  if (HOST === 'web' && rug) {
    rug.dispose(); rug = null; dropStick();
    parts.player.size(YOU.SIZE);
    parts.player.play('Idle', 1, 0, 0);
    $('action').focus({preventScroll:true});
  }
  $('spotlight').hidden = true; $('game').classList.remove('spot');
  R.stage.show(false); if (spot.who === 'birdsong') { parts.bird.size(1); parts.birdSeen = false; } if (spot.who === 'angler') { parts.angler.size(1); parts.rodDown = null; } if (spot.who === 'gardener') { parts.gardener.size(1); parts.gardenerSeen = false; } if (spot.who === 'juniper') { parts.juniper.size(1); parts.juniperSeen = false; }
  // you, exactly as you were: the same size, the same moment of whatever you were doing. draw() puts back your place, your hand and your apple
  if (spot.who === 'player') { const you = parts.player; you.size(YOU.SIZE); you.live(0, { lively: false, act: {} }); if (spot.left[0]) you.play(spot.left[0], 1, spot.left[1], 0); }
  if (!spot.who) game.act('closer:close');
  endPreview();
  stamp = 0;   // the evening picks up where it paused, without a jump
}
function spotView(v, instant) {
  spot.tYaw = v === 'back' ? Math.PI : 0; spot.tZoom = v === 'face' ? 1 : 0; spot.tLift = 0;
  if (v !== 'back') spot.tYaw = Math.round(spot.yaw / (2 * Math.PI)) * 2 * Math.PI;   // the short way round to the front
  if (v === 'back') spot.tYaw = Math.round((spot.yaw - Math.PI) / (2 * Math.PI)) * 2 * Math.PI + Math.PI;
  if (instant || reduced()) { spot.yaw = spot.tYaw; spot.zoom = spot.tZoom; spot.lift = 0; }
  for (const b of document.querySelectorAll('[data-spot]')) b.classList.toggle('on', b.dataset.spot === v);
}
function spotTick(dt) {
  dt = Math.min(dt, 0.1);
  const still = reduced(), k = still ? 1 : Math.min(1, dt * 6), P = parts;
  spot.t += dt; spot.yaw += (spot.tYaw - spot.yaw) * k; spot.zoom += (spot.tZoom - spot.zoom) * k; spot.lift += (spot.tLift - spot.lift) * k;
  if (spot.who === 'player') return playerStage(dt);
  if (spot.who === 'button') return buttonStage(dt);
  if (spot.who === 'birdsong') return birdsongStage(dt);
  if (spot.who === 'angler') return anglerStage(dt);
  if (spot.who === 'gardener') return gardenerStage(dt);
  if (spot.who === 'juniper') return juniperStage(dt);
  P.button?.show(false); P.pebble?.show(false);
  spot.wiggle = Math.max(0, spot.wiggle - dt * 1.6);
  // it blinks, and now and then flicks an ear
  if (spot.t > spot.blinkAt) { spot.eyes = 0.12; spot.blinkAt = spot.t + 2.5 + Math.random() * 3; }
  spot.eyes += (1 - spot.eyes) * Math.min(1, dt * 9);
  for (let i = 0; i < 2; i++) { if (spot.earT[i] > 0) { spot.earT[i] += dt; if (spot.earT[i] > 0.45) spot.earT[i] = 0; } else if (Math.random() < dt * 0.15) spot.earT[i] = 0.01; }
  const ears = spot.earT.map(t => (t > 0 ? Math.sin(t / 0.45 * Math.PI) * 0.6 : 0));
  const O = SPOT.at, floor = [O[0], O[1] + 0.042, O[2]], f = [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)];
  let pair;
  if (HOST === 'web' && rug) {
    spot.zoom = spot.tZoom = 0;
    pair = rug.frame(rooms.pet.nap || game.frame.hatchling.asleep, still);
    if (!pair) return;
    spot.wiggle = pair.beat;
    f[0] = -.68; f[2] = .73;
    const you = P.player;
    you.size(.42);
    you.set(v.add(floor, [-.24,0,0]), basisQuat([0,1,0],[.68,0,.73]));
    you.play('KneelDown', 0, .999, 0);
    you.live(dt, { lively:!still, act:birdPose({face:pair.beat ? 'laugh' : 'glad', t:spot.t}, {lively:!still}) });
    // Sit back on the heels so the planting lean leaves both faces visible.
    you.bend('Spine', [1,0,0], -36);
    you.bend('UpperArm.L', [1,0,0], 24, pair.hand);
    you.bend('Head', [1,0,0], 10, pair.hand);
  }
  const sq = 1 - Math.sin(Math.min(1, spot.wiggle) * Math.PI) * 0.1;
  const stage = spot.preview?.stage || garden.hatched?.stage || 'hatchling', S = STAGE_SCALE[stage] || 1, m = standIn(stage);   // S frames it; m draws it
  const facing = basisQuat([0, 1, 0], f), trail = trails.spot.step(facing, dt, still);   // dragged round, the frills trail
  P.creature.set(HOST === 'web' && pair ? v.add(floor,[.24,0,0]) : floor, facing, [(1 + (1 - sq) * 0.6) * m, sq * m, (1 + (1 - sq) * 0.6) * m]); P.creature.show(true);
  drawBuds(stage !== 'hatchling', spot.t, spot.wiggle); P.mouthApple?.show(false);
  const pose = creaturePose(P.creatureBones, { t: spot.t, moving: false, asleep: false, eyes: spot.eyes, ears, delight: spot.wiggle, wiggle: spot.wiggle, reduced: still, tail: P.creatureTail, trail, ...(HOST === 'web' && pair ? {asleep:pair.asleep, eyes:pair.asleep ? 0 : spot.eyes, expression:pair.expression} : chosen(spot.t)) });
  P.creature.pose(pose.turns, [P.creatureBones.chest, pose.chest], pose);
  for (const [n, pin] of P.creatureEyes || []) n.local(pin.p, pin.r, [1, pose.eyes, 1]);
  for (const [n,pin] of P.creatureMouths || []) n.local(pin.p,pin.r,[pose.mouthWidth,1,1]);
  spotCamera({ at: 0.365 * S, tall: 0.52 * S, out: 0.2 * S }, floor, HOST === 'web' && pair ? [P.player,P.creature] : [P.creature], dt);
}
// The portrait studio (D-136): from all of someone, ears, wings and tail, to their face and on to the stitching. who: everything that has to be in
// the picture. It's measured as they are now, and only ever grows while the page is open, so a wave or a flicked ear can't be cut off
function spotCamera(face, floor, who, dt) {
  if ((spot.look -= dt) <= 0) { spot.look = 0.3; spot.seen = around(spot.seen, rings(who.flatMap(h => R.outline(h, floor)))); }
  if (!spot.seen) return; const e = spot.rings && !reduced() ? 1 - Math.exp(-dt * 4) : 1, S = spot.seen, was = spot.rings || S, mix = (a, b) => a + (b - a) * e; spot.rings = { lo: mix(was.lo, S.lo), hi: mix(was.hi, S.hi), out: S.out.map((x, i) => mix(was.out[i], x)) };
  if (!spot.part || spot.partFor !== innerWidth + 'x' + innerHeight) { const g = $('game').getBoundingClientRect(), b = $('spot-stage').getBoundingClientRect(); spot.partFor = innerWidth + 'x' + innerHeight; spot.part = [(b.left - g.left + 8) / g.width, (b.top - g.top + 32) / g.height, (b.right - g.left - 8) / g.width, (b.bottom - g.top - 60) / g.height]; }
  spot.tLift = Math.min(S.hi - face.at, Math.max(S.lo - face.at, spot.tLift));
  const C = studio({ who: spot.rings, face, part: spot.part, aspect: R.aspect, zoom: spot.zoom, lift: spot.lift }); spot.frame = { floor, face, ...C }; R.setCamera(v.add(C.pos, floor), v.add(C.target, floor), C.up, C.fov, C.shift);
}
// Button on the same rug, twice life size so he fills it. Tap him and he shakes himself out, or looks to see if you saw
const BIG = 2.1;
function buttonStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced();
  P.creature?.show(false); P.pebble.show(false);
  const a = spot.t - (spot.tapped ?? -9), base = idleBird(still ? 0 : spot.t), p = a < 1.7 && !still ? (spot.taps % 2 ? shiver(a) : betweenBird(base, BIRD.see[1], Math.min(1, a / 0.2, Math.max(0, (1.7 - a) / 0.4)))) : base;
  const { turns, chest, more } = rig(P.buttonX, p); more.shade = true; P.button.pose(turns, chest, more);
  P.button.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]), [BIG, BIG, BIG]); P.button.show(true);
  spotCamera({ at: 0.39, tall: 0.44, out: 0.18 }, floor, [P.button], dt);
}
// Mrs. Birdsong on the same rug, a third of her size so the stage's light and view fit her, with Button if he's on her hat.
// Tap her: she laughs, looks at you over her glasses, or turns her cuff over to show you the back
const SMALL = 0.32, SHOWS = [{ face: 'laugh', s: 2.2 }, { gesture: 'listen', s: 6 }, { gesture: 'mend', s: 6.4 }], OWN = [{ clip: 'Greeting', face: 'glad' }, SHOWS[0], { clip: 'Hat' }, SHOWS[1], SHOWS[2]];
function birdsongStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced(), a = spot.t - (spot.tapped ?? -9), list = P.moves ? OWN : SHOWS, S = list[(spot.taps || 0) % list.length], own = S.clip && !still, long = S.clip ? P.bird.durations[S.clip] : S.s, busy = a < long;
  P.creature?.show(false); P.pebble?.show(false); for (const k in P.lap) P.lap[k].show(false); P.bird.show(true); P.bird.size(SMALL);
  if (busy && own) P.bird.play(S.clip, 1, a / long, 0.25); else P.bird.play('Idle', still ? 0 : 1, null, P.moves ? 0.3 : 0);
  P.bird.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]));
  P.bird.live(dt, { lively: !still, act: birdPose(busy ? { ...S, t: a } : undefined, { lively: !still }) });
  if (P.button) {
    const on = game.button.now() === 'hat' || game.button.st.at === 'hat' && !game.button.flying; P.button.show(on);
    if (on) { const { pos, ahead } = P.bird.crown(perch()), { turns, chest, more } = rig(P.buttonX, idleBird(still ? 0 : spot.t)); more.shade = true; P.button.pose(turns, chest, more); P.button.set([pos[0], pos[1] + STITCH(SEASON) * SMALL, pos[2]], basisQuat([0, 1, 0], tangent(ahead, [0, 1, 0])), [SMALL, SMALL, SMALL]); }
  }
  spotCamera(P.button?.entity.enabled ? { at: 0.505, tall: 0.535, out: 0.12 } : { at: 0.47, tall: 0.45, out: 0.12 }, floor, P.button?.entity.enabled ? [P.bird, P.button] : [P.bird], dt);
}
// The Angler on the same rug, up on his feet for once. Tap him and he touches his hat brim, or waves
const NODS = ['Brim', 'Greeting'], MITTENS = ['Wave'];      // no brim to touch in winter, and the wave goes wide of the earflap
function anglerStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced(), him = P.angler, a = spot.t - (spot.tapped ?? -9), nods = HOST === 'web' && him.lapLine ? MITTENS : NODS, nod = nods[(spot.taps || 0) % nods.length], busy = a < him.durations[nod];
  P.creature?.show(false); P.button?.show(false); P.pebble?.show(false); him.show(true); him.size(SMALL); if (HOST === 'web') him.lapLine?.(false);
  if (busy && !still) him.play(nod, 1, a / him.durations[nod], 0.25); else him.play('Idle', still ? 0 : 1, null, HOST === 'web' && still && him.lapLine ? 0 : 0.4);      // held still, a fade never finishes, and he'd keep the shape of the bench
  him.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]));
  him.live(dt, { lively: !still, act: birdPose({ face: busy ? 'glad' : 'neutral', t: spot.t }, { lively: !still }) });
  spotCamera({ at: 0.40, tall: 0.40, out: 0.12 }, floor, [him], dt);
}
// The Gardener on the same rug. Tap them and they wave, have a think, change their mind about it, or see to their cuffs
const MUSES = [['Greet', 'gWelcome'], ['Consider', 'gWrong'], ['Angle', 'gRather'], ['Cuff', 'gCuff'], ['Open', 'gDelight']];
function gardenerStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced(), them = P.gardener, a = spot.t - (spot.tapped ?? -9), [clip, face] = MUSES[(spot.taps || 0) % MUSES.length], busy = a < them.durations[clip];
  P.creature?.show(false); P.button?.show(false); P.pebble?.show(false); them.show(true); them.size(SMALL);
  if (busy && !still) them.play(clip, 1, a / them.durations[clip], 0.3); else them.play('Idle', still ? 0 : 1, null, 0.4);
  them.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]));
  them.live(dt, { lively: !still, act: birdPose({ face: TRY?.gardenerface || (busy ? face : 'neutral'), t: spot.t }, { lively: !still }) });
  spotCamera({ at: 0.43, tall: 0.42, out: 0.12 }, floor, [them], dt);
}
function gardenerNotes() {
  const N = GARDENER.notes, h = garden.gardener.heard, row = (t, d) => `<dt>${t}</dt><dd><p>${esc(d)}</p></dd>`;
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(GARDENER.name)}</h2><p class="sub">${esc(N.sub)}</p>
    <dl>${row('Usual place', N.place)}${row('Right now', N.now[lastFrame?.gardener?.clip] || N.now.other)}${row('To look at', N.look)}${row('Likes', N.likes)}${h.shoes ? row('The shoes', h.again ? N.again : N.shoes) : ''}</dl>`;
}
// Juniper on the same rug. Tap them and they wave, go through their pockets, find the pencil, or have a look at a twig
const POCKETS = [['Wave', 'jWave'], ['Pockets', 'jPockets'], ['Pencil', 'jPencil'], ['Branches', 'jBranches'], ['Count', 'jCount']];
function juniperStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced(), them = P.juniper, a = spot.t - (spot.tapped ?? -9), [clip, face] = POCKETS[(spot.taps || 0) % POCKETS.length], busy = a < them.durations[clip];
  P.creature?.show(false); P.button?.show(false); P.pebble?.show(false); them.show(true); them.size(SMALL);
  if (busy && !still) them.play(clip, 1, a / them.durations[clip], 0.3); else them.play('Idle', still ? 0 : 1, null, 0.4);
  P.twig.show(busy && !still && clip === 'Branches' && a > 0.2); them.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]));
  them.live(dt, { lively: !still, act: birdPose({ face: TRY?.juniperface || (busy ? face : 'neutral'), t: spot.t }, { lively: !still }) });
  spotCamera({ at: 0.43, tall: 0.42, out: 0.12 }, floor, [them], dt);
}
function juniperNotes() {
  const N = JUNIPER.notes, J = lastFrame?.juniper, h = garden.juniper.heard, row = (t, d) => `<dt>${t}</dt><dd><p>${esc(d)}</p></dd>`;
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(JUNIPER.name)}</h2><p class="sub">${esc(N.sub)}</p>
    <dl>${row('Usual place', N.place)}${row('Right now', J?.gone ? N.gone : N.now[J?.clip] || N.now.other)}${row('To look at', N.look)}${row('Likes', N.likes)}${h.fun ? row('For fun', N.fun) : ''}</dl>`;
}
// You on the same rug. Each tap brings the next face from your sheet, and the first one waves
function playerStage(dt) {
  const P = parts, O = SPOT.at, floor = [O[0], O[1] + 0.034, O[2]], still = reduced(), you = P.player, a = spot.t - (spot.tapped ?? -9), [face, seconds, clip] = YOU.MOODS[((spot.taps || 1) - 1) % YOU.MOODS.length], busy = a < (seconds || you.durations[clip]);
  P.creature?.show(false); P.button?.show(false); P.pebble?.show(false); you.show(true); you.size(SMALL);
  if (busy && clip && !still) you.play(clip, 1, a / you.durations[clip], 0.3); else you.play('Idle', still ? 0 : 1, null, 0.4);
  you.set(floor, basisQuat([0, 1, 0], [Math.sin(spot.yaw), 0, Math.cos(spot.yaw)]));
  you.live(dt, { lively: !still, act: birdPose({ face: busy ? face : 'neutral', t: spot.t }, { lively: !still }) });
  spotCamera({ at: 0.43, tall: 0.42, out: 0.12 }, floor, [you], dt);
}
function playerNotes() {
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(PLAYER.name)}</h2><p class="sub">${esc(PLAYER.sub)}</p>
    <dl>${[['Hair', PLAYER.hair[parts.player.style]], PLAYER.look[0], ...PLAYER.clothes[parts.player.dressed || 'default'], ...PLAYER.look.slice(1), ...(parts.player.jamEnabled ? [PLAYER.jam] : [])].map(([t, d]) => `<dt>${esc(t)}</dt><dd><p>${esc(d)}</p></dd>`).join('')}</dl>`;
}
function anglerNotes() {
  const N = ANGLER.notes, cold = HOST === 'web' && parts.angler?.lapLine && N.winter, h = garden.angler.heard, row = (t, d) => `<dt>${t}</dt><dd><p>${esc(d)}</p></dd>`;
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(ANGLER.name)}</h2><p class="sub">${esc(N.sub)}</p>
    <dl>${row('Usual place', N.place)}${row('Right now', cold && lastFrame?.angler?.clip === 'Sit' ? cold.lap : N.now[lastFrame?.angler?.clip] || N.now.Fish)}${row('To look at', cold ? cold.look : N.look)}${row('Likes', N.likes)}${h.hat ? row('The hat', N.hat) : ''}${h.tune ? row('The tune', N.tune) : ''}</dl>`;
}
function birdsongNotes() {
  const N = BIRDSONG.notes, B = lastFrame?.birdsong || {}, row = (t, d) => `<dt>${t}</dt><dd><p>${esc(d)}</p></dd>`;
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(BIRDSONG.name)}</h2><p class="sub">${esc(N.sub)}</p>
    <dl>${row('Usual place', N.place)}${row(B.held === 'book' ? 'Reading today' : 'Right now', N.now[B.held || (B.atScope ? 'scope' : 'walk')])}${row('To look at', N.look)}${row('Likes', N.likes)}${row('Button', N.button)}${garden.birdsong.heard.dogFirst != null ? row('The growl', N.growl) : ''}</dl>`;
}
function buttonNotes() {
  const N = BUTTON.notes, row = (t, d) => `<dt>${t}</dt><dd><p>${esc(d)}</p></dd>`;
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">Button</h2><p class="sub">${esc(N.sub)}</p>
    <dl>${row('Right now', N.now[game.button.now()])}${row('To look at', N.look)}${row('Usual haunts', N.haunts)}${row('Likes', N.likes)}${row('Mrs. Birdsong', N.her)}${garden.birdsong.fleck ? row('And you', N.fleck) : ''}</dl>`;
}
function renderNotes(formOpen = false) {
  if (spot.who === 'player') return playerNotes();
  if (spot.who === 'button') return buttonNotes();
  if (spot.who === 'birdsong') return birdsongNotes();
  if (spot.who === 'angler') return anglerNotes();
  if (spot.who === 'gardener') return gardenerNotes();
  if (spot.who === 'juniper') return juniperNotes();
  if (spot.preview) {
    const name = esc(garden.hatched?.name || 'your little one'), Fam = spot.preview.family[0].toUpperCase() + spot.preview.family.slice(1);
    $('closer-body').innerHTML = `<p class="kicker">For the founder</p><h2 class="name" id="spot-name">The ${esc(Fam)} Budling</h2>
      <p class="sub">${esc(Fam)} family · Budling · a preview</p>
      <p>A budling with a model of its own, wearing ${name}'s colours and markings so you can see the genetics carry over. Turn it round, look at its face, and see its buds and its tail from the back.</p>
      <p class="hint">Nothing in your garden changes. Close this and ${name} is back.</p>`;
    return;
  }
  const H = garden.hatched, t = traits(garden.charts), names = { a: garden.birth.a.name, b: garden.birth.b.name }, L = traitLines(t, names);
  const fam = parts.creatureFamily || H.family || t.family, Fam = fam[0].toUpperCase() + fam.slice(1);   // the one on the stage
  const when = H.at ? new Date(H.at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'Before the garden kept dates';
  const sw = c => `<span class="swatch" style="background:${c}"></span>`, see = attrs => `<button class="see" ${attrs}>See the connection</button>`;
  const F = lastFrame?.hatchling || {}, night = (lastFrame?.sky?.stars ?? 0) > 0.6;
  const mood = F.mode === 'tucked' || F.mode === 'cushion' ? 'Asleep on its cushion by the door' : F.mode === 'sleepy' || F.mode === 'homeward' ? 'Very sleepy, and taking you home'
    : F.mode === 'growing' ? 'Just awake, and finding out how big it is' : F.holding === 'apple' || F.mode === 'fetch' ? 'Carrying something, very carefully'
    : F.mode === 'hollow' ? 'Curled up in the hollow under the Mitten Spruce' : F.asleep ? 'Sleepy, curled up for a nap' : F.mode === 'favourite' ? 'Happy, in its favourite spot' : F.mode === 'apple' ? 'Thinking about apples'
    : F.mode === 'bench' ? lastFrame.angler.fishing ? 'Sitting with the Angler, watching the float' : 'Sitting on the bench by the pond' : F.mode === 'garden' ? 'Up on the Moon Garden’s bench beside you' : F.mode === 'quirk' ? 'Busy with one of its habits' : F.mode === 'admire' ? 'Showing itself off for you' : night ? 'Drowsy, but staying up with you' : 'Content, keeping you company';
  const colour = (H.profile?.coat || [t.coat.a.colour])[0];
  const stage = H.stage && STAGES.includes(H.stage) ? H.stage : 'hatchling', nowAt = STAGES.indexOf(stage);
  const stages = STAGES.map((s, i) => `<figure class="${i === nowAt ? 'now' : ''}">${silhouette(fam, s)}<figcaption>${STAGE_NAME[s]}, ${i === nowAt ? 'now' : i < nowAt ? 'before' : 'someday'}</figcaption></figure>`).join('');
  $('closer-body').innerHTML = `<p class="kicker">Field notes</p><h2 class="name" id="spot-name">${esc(H.name)}</h2>
    <p class="sub">${esc(Fam)} family · ${STAGE_NAME[stage]}${stage === 'hatchling' || parts.creatureStage === stage ? '' : ' (a stand-in until its own model is made)'}${H.pronouns ? ' · ' + esc(H.pronouns) : ''}</p>
    <dl>
    <dt>Hatched</dt><dd>${esc(when)}</dd>
    <dt>${sw(t.coat.a.colour)}${t.coat.a.element === t.coat.b.element ? '' : sw(t.coat.b.colour)}Felt</dt><dd><p>${esc(L.coat)}</p></dd>
    <dt>${t.markings.map(m => sw(m.colour)).join('')}Markings</dt><dd>${L.markings.map(m => `<p>${esc(m.text)}</p>${see(`data-moon="${m.who}"`)}`).join('')}</dd>
    <dt>Tail</dt><dd><p>${esc(L.tail)}</p>${t.tail.aspect != null ? see(`data-aspect="${t.tail.aspect}"`) : ''}</dd>
    <dt>${t.venus.map(x => sw(x.colour)).join('')}${fam === 'axolotl' ? 'Frills' : 'Ears'}</dt><dd>${L.venus.map(x => `<p>${esc(x.text)}</p>${see(`data-point="${x.who}:venus"`)}`).join('')}</dd>
    <dt>Favourite spot</dt><dd><p>${esc(L.spot.replace(/^Its favourite spot is /, '').replace(/^./, c => c.toUpperCase()))}</p>${t.spot.aspect != null ? see(`data-aspect="${t.spot.aspect}"`) : ''}</dd>
    <dt>Quirks</dt><dd>${quirkNotes()}</dd>
    <dt>Right now</dt><dd>${esc(mood)}</dd>
    <dt>Growing up</dt><dd><div class="spot-stages" style="--now:${colour}">${stages}</div></dd>
    </dl>
    <details class="spot-name"${formOpen ? ' open' : ''}><summary>Name and pronouns</summary>
    <label>Name <input id="spot-rename" maxlength="24" autocomplete="off" value="${esc(H.name)}"></label>
    <label>Pronouns <input id="spot-pronouns" maxlength="24" autocomplete="off" list="spot-pronoun-list" placeholder="Optional" value="${esc(H.pronouns || '')}"></label>
    <datalist id="spot-pronoun-list">${['she/her', 'he/him', 'they/them', 'it/its'].map(p => `<option value="${p}">`).join('')}</datalist>
    <p class="hint">Both are optional and can change any time. Its name from your stars is ${esc(H.chartName || H.name)}.</p>
    <div class="row"><button data-name="save">Save</button><button data-name="reset">Use its star name</button></div></details>`;
}
// ---------- the Bond Book (design 4 and 9; D-032) ----------
// One page for each quirk the players have come to understand: what it does, the real contact behind it
// (or an honest stand-in), and See the connection. Pages still to find are left as blank outlines.
function bondNames() { return garden.birth ? { a: garden.birth.a.name, b: garden.birth.b.name } : { a: 'One of you', b: 'the other' }; }
function bondPages() {
  const H = garden.hatched, fam = parts.creatureFamily || H.family;
  // pages found, in the order they were found, then the blank ones still to find
  const list = (H.quirks || []).map(q => ({ q, found: garden.bond?.pages?.[q.kind] }))
    .sort((x, y) => (x.found ? 0 : 1) - (y.found ? 0 : 1) || (x.found && y.found ? x.found.foundAt.localeCompare(y.found.foundAt) : 0));
  // the tale's framing line goes on the first real page found (Celestial Storybook English 4A.06)
  const first = list.find(x => x.found && !x.q.symbolic);
  return list.map(x => ({ ...x, page: quirkPage(x.q, bondNames(), garden.charts, H.name, fam, x === first) }));
}
const seeButton = i => (i >= 0 && garden.birth ? `<button class="see" data-aspect="${i}">See the connection</button>` : '');
function quirkNotes() {
  const list = bondPages(), found = list.filter(x => x.found), left = list.length - found.length;
  if (!list.length) return '<p>Its habits are still its own secret.</p>';
  if (!found.length) return `<p>${esc(BOND.none(garden.hatched.name))}</p>`;
  return found.map(x => `<p class="quirk"><b>${esc(x.page.title)}.</b> ${esc(x.page.does)}</p>${seeButton(x.page.aspect)}`).join('')
    + (left ? `<p class="soft">${left === 1 ? 'One more' : left === 2 ? 'Two more' : left + ' more'} still to find out.</p>` : '');
}
// the pocket toolbar (D-033): what shows, and the Bond Book's count
function pocketState() {
  const q = garden.hatched?.quirks;
  $('bond-btn').hidden = $('habit-row').hidden = !q;
  if (q) $('bond-count').textContent = q.filter(x => garden.bond?.pages?.[x.kind]).length + '/' + q.length;
  $('chart-btn').hidden = !garden.charts;
}
function openBond() {
  const H = garden.hatched; if (!H?.quirks) return;
  const list = bondPages(), k = list.filter(x => x.found).length, fam = parts.creatureFamily || H.family, colour = (H.profile?.coat || ['#f0c8a8'])[0];
  const day = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
  const early = !!(H.growth?.sleepy || H.stage && H.stage !== 'hatchling');
  $('bond-pages').innerHTML = `<p class="bond-count">${esc(k === list.length ? BOND.all(H.name) : k ? BOND.some(k, list.length) : BOND.none(H.name))}</p>` + (early ? growingPage() : '') + list.map(x => x.found
    ? `<article class="bond-page">${quirkArt(fam, x.q.kind, colour)}<h3 class="name">${esc(x.page.title)}</h3><p class="meta">Understood ${esc(day(x.found.foundAt))}</p><p>${esc(x.page.does)}</p><p class="why">${esc(x.page.why)}</p>${seeButton(x.page.aspect)}</article>`
    : `<article class="bond-page unfound"><div class="blank"></div><p>${esc(BOND.unfound)}</p></article>`).join('') + (early ? '' : growingPage());
  $('bond').hidden = false;
}
function showBondCard(e) {
  if (speech.wait(() => showBondCard(e))) return;
  const x = bondPages().find(x => x.q.kind === e.kind); if (!x) return;
  const el = card('discovery', `<div class="who name">${esc(BOND.found)}</div><p><b>${esc(x.page.title)}</b>. ${esc(x.page.does)}</p><div class="row"><button class="primary" data-b>Open the Bond Book</button><button>Lovely</button></div>`);
  el.onclick = ev => { if (ev.target.closest('[data-b]')) openBond(); el.remove(); };
}
function keepName(name, pronouns) {
  const H = garden.hatched;
  H.chartName ||= H.name;
  H.name = name || H.chartName;
  if (pronouns) H.pronouns = pronouns; else delete H.pronouns;
  savePending = clock + 0.1; writeSave();
  renderNotes(true);
}
function bindCloser() {
  const box = $('spotlight'), stage = $('spot-stage');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.close != null) return closeCloser();
    if (b.id === 'spot-camera') return sitting();
    if (b.id === 'spot-cloth') { spot.cloth = spot.dark ? 'day' : 'night'; return hangCloth(spot.cloth); }
    if (b.dataset.spot) return spotView(b.dataset.spot);
    if (b.dataset.name === 'save') return keepName($('spot-rename').value.trim().replace(/\s+/g, ' ').slice(0, 24), $('spot-pronouns').value.trim().slice(0, 24));
    if (b.dataset.name === 'reset') return keepName('', $('spot-pronouns').value.trim().slice(0, 24));
    if (b.dataset.moon) openChart(garden, { moon: b.dataset.moon });
    else if (b.dataset.point) openChart(garden, { point: b.dataset.point.split(':') });
    else if (b.dataset.aspect != null) openChart(garden, { aspect: +b.dataset.aspect });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && print.putAway()) return; if (spot.open && e.key === 'Escape' && $('chart').hidden) closeCloser(); });
  // drag to turn it, pinch or scroll to come closer, and once you're close, drag up or down to look over the rest of it; a tap without a drag gets a happy wiggle
  const d2 = () => { const [a, b] = [...spot.pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  stage.addEventListener('pointerdown', e => {
    if (HOST === 'web' && rug) return;
    if (e.target.closest('button')) return;
    spot.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); stage.setPointerCapture(e.pointerId);
    spot.pinch = spot.pointers.size === 2 ? d2() : 0; spot.moved = spot.pointers.size === 1 ? 0 : 99;
  });
  stage.addEventListener('pointermove', e => {
    const p = spot.pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; spot.moved += Math.abs(dx) + Math.abs(dy);
    spot.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (spot.pointers.size === 2) { const d = d2(); if (spot.pinch) spot.tZoom = Math.min(2, Math.max(0, spot.tZoom + (d - spot.pinch) / 200)); spot.pinch = d; }
    else if (spot.moved > 6) { const near = Math.min(1, spot.zoom); spot.tYaw += dx * 0.012 * (spot.zoom > 1 ? 1 - 0.55 * (spot.zoom - 1) : 1); if (spot.frame) spot.tLift += dy * near * 2 * spot.frame.away * Math.tan(LENS.portrait * Math.PI / 360) / innerHeight; }
    for (const b of document.querySelectorAll('[data-spot]')) b.classList.remove('on');
    if (reduced()) { spot.yaw = spot.tYaw; spot.zoom = spot.tZoom; spot.lift = spot.tLift; }
  });
  const up = e => {
    if (!spot.pointers.has(e.pointerId)) return;
    spot.pointers.delete(e.pointerId); spot.pinch = 0;
    if (e.type === 'pointerup' && spot.moved < 6 && !spot.pointers.size) { spot.wiggle = 1; spot.earT = [0.01, 0.2]; spot.eyes = 0.2; spot.taps = (spot.taps || 0) + 1; spot.tapped = spot.t; if (spot.who !== 'player') playCall(spot.who || 'trill', { mood: 'pleased' }, spot.preview || garden.hatched); }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { e.preventDefault(); spot.tZoom = Math.min(2, Math.max(0, spot.tZoom - Math.sign(e.deltaY) * 0.12)); if (reduced()) spot.zoom = spot.tZoom; }, { passive: false });
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') spot.tYaw -= 0.3; else if (e.key === 'ArrowRight') spot.tYaw += 0.3;
    else if (e.key === '+' || e.key === '=') spot.tZoom = Math.min(2, spot.tZoom + 0.2); else if (e.key === '-') spot.tZoom = Math.max(0, spot.tZoom - 0.2); else return;
    e.preventDefault(); if (reduced()) { spot.yaw = spot.tYaw; spot.zoom = spot.tZoom; }
  });
}
function card(cls, html) {
  const el = document.createElement('div');
  el.className = 'card ' + cls; el.innerHTML = html;
  $('cards').append(el);
  return el;
}
// The speech card (D-089): src/app/speech.js. While it's up the walking controls and the bottom menu are away
const putAway = on => { $('game').classList.toggle('talking', on); if (!on) return; dropStick(); dropOffer(); hintCard?.remove(); hideRemark(); showView(''); if (performance.now() - captionAt < 1600) { const t = $('caption').textContent; speech.wait(() => showCaption(t)); } $('caption').classList.remove('on'); };
const speech = createSpeech({ size: TRY?.words || '', game: () => game, play: (voice, mood) => voice && playCall(voice, { mood }), closer: who => openCloser(who),
  closerFor: voice => voice === BIRDSONG.voice && parts.bird?.live ? 'birdsong' : voice === 'angler' && lastFrame?.angler.show && parts.angler?.live ? 'angler' : voice === 'gardener' && parts.gardener ? 'gardener' : voice === 'juniper' && parts.juniper ? 'juniper' : '',
  settle: () => handleEvents(), shown: () => putAway(true), gone: () => putAway(false) });
// narration, one line at a time. Lines held back by the speech card follow each other once it has gone
let captionAt = -1e9, captionEnds = 0;
function showCaption(text) {
  if (!text || speech.wait(() => { const w = Math.max(0, captionEnds - performance.now()); captionEnds = performance.now() + w + 3200 + text.length * 40; w ? setTimeout(() => showCaption(text), w) : showCaption(text); })) return;
  const c = $('caption'), long = 3200 + text.length * 40; c.textContent = text; c.classList.add('on'); captionAt = performance.now(); captionEnds = Math.max(captionEnds, captionAt + long);
  clearTimeout(captionTimer); captionTimer = setTimeout(() => c.classList.remove('on'), long);
}
// A passing remark, said while you walk by: a small stitched label beside the speaker, which follows them and fades
let remark = null, remarkTimer = 0;
function showRemark(e) {
  if (speech.open || indoors) return;
  if (!remarkAt(e.who)) { showCaption('“' + e.text + '”'); return; }   // out of the picture: read it instead
  $('caption').classList.remove('on');
  remark = e.who; $('remark').textContent = e.text; placeRemark(); $('remark').classList.add('on'); audio.play(e.who);
  clearTimeout(remarkTimer); remarkTimer = setTimeout(hideRemark, 3000 + e.text.length * 45);
}
function hideRemark() { remark = null; $('remark')?.classList.remove('on'); }
function remarkAt(who) {
  const f = lastFrame, p = who === 'angler' ? f?.angler : f?.birdsong; if (!p?.show) return null;
  const n = v.norm(p.pos), q = project(f.camera, f.camera.fov || R.wide, R.aspect, v.add(p.pos, v.mul(n, who === 'angler' || p.clip === 'Sit' ? 1.05 : 1.4)));
  return q && q[0] > -0.05 && q[0] < 1.05 && q[1] > 0 && q[1] < 0.75 ? q : null;
}
function placeRemark() {
  if (!remark) return; const q = remarkAt(remark); if (!q) { hideRemark(); return; }
  const el = $('remark'), g = $('game'), W = g.clientWidth, H = g.clientHeight, w = el.offsetWidth, h = el.offsetHeight, x = q[0] * W, gap = H * 0.05, right = x + gap + w < W - 8 || x < W / 2;
  el.style.transform = `translate(${Math.round(Math.max(8, Math.min(W - w - 8, right ? x + gap : x - gap - w)))}px, ${Math.round(Math.max(64, q[1] * H - h - 6))}px)`;
}
function showHint(text) {
  if (HOST === 'web' && (TRY?.carry || TRY?.affection)) return;      // nothing in front of what's being looked at
  if (speech.wait(() => showHint(text))) return;
  hintCard?.remove();
  const el = hintCard = card('hint', `<p>${esc(text)}</p>`);
  el.onclick = () => el.remove();
  setTimeout(() => el.remove(), 9000);
}
function showDiary(text) {
  if (HOST === 'web' && (TRY?.carry || TRY?.affection)) return;
  if (speech.wait(() => showDiary(text))) return;
  const el = card('diary', `<div class="who name">Left on your doorstep</div><p>“${esc(text)}”</p><div class="row"><button class="primary">Smile</button></div>`);
  el.onclick = () => el.remove();
}
function showDiscovery(e) {
  if (speech.wait(() => showDiscovery(e))) return;
  const el = card('discovery', `<div class="who name">New in your field journal</div><p><b>${esc(e.entry.title)}</b>. ${esc(e.entry.note)}</p><div class="row"><button class="primary" data-j>Open the journal</button><button>Lovely</button></div>`);
  el.onclick = ev => { if (ev.target.closest('[data-j]')) openJournal(); el.remove(); };
}
// The Goodnight note (D-135): small, at the bottom, with nothing dimmed behind it. It asks nothing: the garden's already kept. Resting folds it
// down to a word you can tap to have it back
function showEnd(e) { speech.forget(); speech.close(); audio.ambience('hearth', true); audio.ambience('clock', true); goodnight(e); }
function goodnight(e, folded = false) {
  photo?.set(false);
  const el = $('goodnight'), kept = writeSave(), W = EVENING_END; el.hidden = false; el.classList.toggle('folded', folded);
  el.innerHTML = folded ? `<button data-open>${esc(W.again)}</button><button data-up>${esc(indoors ? W.up : W.out)}</button>`
    : `<div class="who name">${esc(e.title)}</div><p>${esc(e.lines.at(-1))} ${esc(TRY ? W.pretend : kept.ok ? W.saved : lastSaveNote)}</p><div class="row">${indoors ? `<button data-rest>${esc(W.rest)}</button><button data-up>${esc(W.up)}</button>` : `<button data-up>${esc(W.out)}</button>`}<button data-title>${esc(W.go)}</button></div>`;
  el.onclick = ev => {
    const on = k => ev.target.closest(`[data-${k}]`); if (on('open')) goodnight(e); else if (on('rest')) goodnight(e, true);
    else if (on('up')) { noGoodnight(); if (indoors) rooms.act('room:up'); else { audio.ambience('hearth', false); audio.ambience('clock', false); } }
    else if (on('title')) { el.querySelectorAll('button').forEach(b => { b.disabled = true; }); audio.ambience('hearth', false); audio.ambience('clock', false); game.turnIn(); reopen(); }
  };
}
function noGoodnight() { const el = $('goodnight'); el.hidden = true; el.innerHTML = ''; }

// ---------- inside the cottage (D-134) ----------
// In through the purple door: core/rooms.js knows where you can walk, core/stage.js holds the camera, and render/cottage.js draws the rooms Serena
// approved. The evening waits outside until you come back out.
const rooms = createRooms({ fov: LENS.everyday });
let indoors = false, room = null, roomT = 0, moving = false, abed = false;
const blink = ms => new Promise(r => setTimeout(r, ms));
const indoorFolk = () => { R.room.include(parts.player.entity); R.room.include((parts.creature || parts.hatch).entity); if (R.meadow.earth) R.room.include(R.meadow.earth); };
/** The furniture, and then a run-through out of sight, in the first still moment, so going in later is only going in */
let furnishing = null, rehearsed = false;
const furnishRooms = (h, files) => furnishing ||= (async () => { const l = files || await roomsReady; await h.furnish(l?.[0] || await fetchFile('cottage-inside')); spent(l); mark('roomsReady'); })().catch(error => { furnishing = null; throw error; });
const furnishHouse = async (h, files) => {
  await furnishRooms(h, files); if (rehearsed) return; rehearsed = true;
  // each of the three drawings waits until you're standing still with nothing under your finger (D-140). It used to give up waiting after twelve
  // seconds and draw them while you walked. If you never stop, they're made behind the fade at the door instead
  const settled = () => playing && !indoors && !moving && !test && !far?.up && !spot.open && !document.hidden && stillFor > 0.5 && handsOff();
  (async () => { indoorFolk(); if (await h.rehearse((look, set) => R.room.rehearse(look, set), async () => { while (!settled()) { if (indoors) return false; await blink(200); } return true; })) mark('roomsRehearsed'); })().catch(err => console.error(err));
};
/** For getting dressed: the same renderer, player and cottage the evening goes on to use. Safe to ask again after any of it fails */
async function openNook(look) {
  loadMark('nookStart');
  audio.mode('dressing');
  graphics?.start(); started = true;
  $('births').hidden = $('start').hidden = true; $('loading').hidden = false; $('loading-text').textContent = 'Getting dressed…';
  await openScene(look);
  const h = parts.cottage || await raiseCottage(await cottageReady || await Promise.all(cottageFiles().map(fetchFile)));
  await furnishRooms(h); R.room.include(parts.player.entity);
  return { R, player: parts.player, house: h, stars: inherit(garden.charts).colours, fetchFile: dressTest ? async k => { if (dressTest.trouble.change) { dressTest.trouble.change = false; throw new Error('pretend: it didn’t come'); } return fetchFile(k); } : fetchFile, original: parts.asMade };
}
async function enterCottage({ with: together = true, carried = null, home = false } = {}) {
  game?.stopGame?.();
  if (moving || indoors) return; moving = true; dropStick();
  try {
    ordinary?.enter();
    // you wait on the step, not behind a curtain, if the rooms aren't ready
    if (!parts.cottage?.furnished) { const t = setTimeout(() => showCaption('Somebody’s lighting the lamps. The door will open in a moment.'), 500); try { const h = parts.cottage || await cottageBuilt; if (!h) throw new Error('the cottage isn’t here yet'); await furnishHouse(h); } finally { clearTimeout(t); } }
    ordinary?.furnished();
    $('fade').classList.add('full', 'warm'); await blink(reduced() ? 30 : 260); speech.forget(); speech.close(); hintCard?.remove();
    rooms.enter({ carried, home, with_: together && !!garden.hatched, still: reduced(), grown: garden.hatched?.stage === 'budling' }); if (HOST === 'web' && TRY?.rug) rooms.walker.z = 1.3;
    indoors = true; roomT = game.visit.time;
    indoorFolk(); R.room.show(true); pace.fresh();
    $('game').classList.add('indoors'); $('home-btn').querySelector('span').textContent = 'Go outside'; $('caption').classList.remove('on'); if (game.tripod) photo.hold(false);
    audio.ambience('hearth', true); audio.ambience('clock', true);
    for (const t = performance.now(); performance.now() - t < 1500;) { await blink(50); if (R.made && parts.cottage.ready && performance.now() - t > 90) break; }      // until there's nothing left to pop in
  } catch (err) { ordinary?.control(false); console.error(err); showHint('The door’s stuck. Give it a moment and try again.'); }
  finally { $('fade').classList.remove('full', 'on'); setTimeout(() => $('fade').classList.remove('warm'), 700); moving = false; if (indoors) ordinary?.control(true); }
}
async function leaveCottage() {
  if (HOST === 'web' && rug) closeCloser();
  if (moving || !indoors) return; moving = true; dropStick(); rooms.noTea(); teaButtons(null);
  ordinary?.leave();
  $('fade').classList.add('full', 'warm'); await blink(reduced() ? 30 : 260);
  indoors = false; noGoodnight(); $('game').classList.remove('abed'); R.room.show(false); pace.fresh(); { const c = rooms.carrying, asleep = !!rooms.pet.bed; game.comeOut(rooms.pet.on, c); if (asleep) showCaption(CARRYING.along(garden.hatched.name)); } photo.hold(false);
  $('game').classList.remove('indoors'); $('home-btn').querySelector('span').textContent = 'Go inside'; audio.ambience('hearth', false); audio.ambience('clock', false);
  await blink(60); $('fade').classList.remove('full', 'on'); setTimeout(() => $('fade').classList.remove('warm'), 700); moving = false;
  ordinary?.outside();
}
function roomAct(id) {
  if (HOST === 'web' && id === 'room:rug') return openRug();
  if (/^room:(tea|pour)$/.test(id) && !teaTime()) return;
  const then = rooms.act(id); if (then === 'out') leaveCottage(); else if (then === 'pet') offerArms(); }
// nothing else going on: no fade, no picture being taken, nobody looked at closely
const teaTime = () => indoors && !moving && !photo?.on && !spot.open && !speech.open && !document.hidden && !$('fade').classList.contains('on');
function roomStep(dt, inp) {
  if (rooms.tea && !teaTime()) rooms.noTea(); if (pouring) { held += dt; if (held > 0.2) rooms.pour(dt / TEA.long); }
  room = rooms.update(dt, moving || $('fade').classList.contains('on') ? {} : inp, R.aspect); roomT += dt; if (rooms.leaving) { rooms.leaving = false; leaveCottage(); return; }
  for (const k of rooms.told()) { const n = garden.hatched.name; showCaption(k === 'noRoom' ? CARRYING.noRoom : k === 'up' ? CARRYING.up[garden.hatched.family](n) : CARRYING[k === 'asleep' ? 'asleepIn' : k](n)); }
  if (HOST === 'web' && !room.action && canSit()) room.action = {id:'room:rug', label:'Sit on the rug'};
  if (room.also && !teaTime()) { room.action = room.also; room.also = null; } teaButtons(room);
  const B = room.bed, down = !!B && !rooms.walker.bed?.out; if (down !== abed) { abed = down; $('game').classList.toggle('abed', down); if (down) { dropStick(); photo.set(false); } else noGoodnight(); } if (B?.settled && $('goodnight').hidden && !moving) goodnight(game.bedtime());
  const o = lastFrame || game.frame, gone = { ...o.angler, show: false }, p = room.pet, t = roomT;
  draw({ ...o, player: { ...o.player, ...room.player, holding: null }, camera: room.camera, action: room.action, angler: gone, gardener: { ...o.gardener, show: false }, juniper: { ...o.juniper, show: false }, birdsong: { ...o.birdsong, show: false }, frog: { ...o.frog, visible: false, ripples: [] }, halos: o.halos.map(h => ({ ...h, size: 0 })), fireflies: [], treesChanged: false, marksChanged: false, weather: null,
    hatchling: { ...o.hatchling, hidden: !p, t, asleep: p?.nap > 0.5, holding: null, mode: 'follow', eyes: p?.carried ? Math.min(t % 4.3 < 0.13 ? 0.15 : 1, 1 - 0.88 * p.carried.drowse) : p?.nap ? 1 - p.nap : t % 4.3 < 0.13 ? 0.15 : 1, ...(p?.carried ? { carried: p.carried } : { carried: null }), scale: p?.nap === 1 && !reduced() ? [1.12, 0.8, 1.12].map((x, i) => x + (i === 1 ? -1 : 1) * 0.025 * Math.sin(t * 1.6)) : p?.nap ? [1 + 0.12 * p.nap, 1 - 0.2 * p.nap, 1 + 0.12 * p.nap] : [1, 1, 1], wiggle: 0, stretch: 0, cheer: null, rock: null, ears: p?.moving ? [Math.sin(t * 9) * 0.12, Math.sin(t * 9 + 1) * 0.12] : [0, 0], ...(p || {}), ...(p?.carried ? { level: p.quat } : {}) } }, dt);
}

// ---------- the telescope's eyepiece: the real sky tonight, drawn as a round view ----------
const PLEIADES = [[0, 0, 2.9], [-22.8, 3, 3.6], [-23.3, -2, 5.1], [35.8, 0, 3.7], [22.8, -16, 3.9], [16, 10, 4.2], [31.3, -22, 4.3], [36.7, -11, 5.4], [21.7, -27, 5.8]];
function eyepieceSvg(t) {
  const field = (n, seed) => { let x = seed, out = ''; const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 92; out += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(100 + Math.sin(a) * d).toFixed(1)}" r="${(0.4 + r() * 0.7).toFixed(2)}" fill="#e9e6ff" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`; } return out; };
  const star = (x, y, mag, c = '#f2f4ff') => { const r = Math.max(0.9, 4.2 - (mag - 2.9) * 0.95); return `<circle cx="${x}" cy="${y}" r="${(r * 2.6).toFixed(1)}" fill="${c}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${c}"/>`; };
  let body = '';
  if (t.kind === 'moon') {
    const m = t.moon, R = 62, k = m.lit, rx = Math.abs(1 - 2 * k) * R, right = m.waxing ? 1 : 0;
    // the lit limb is a half circle on the sun's side; the terminator is a half ellipse
    const limb = `M100 ${100 - R} A${R} ${R} 0 0 ${right} 100 ${100 + R}`;
    const term = `A${rx.toFixed(1)} ${R} 0 0 ${k > 0.5 ? right : 1 - right} 100 ${100 - R}`;
    body = field(40, 7) + `<circle cx="100" cy="100" r="${R}" fill="#2e2c48"/><path d="${limb} ${term} Z" fill="#f3ead2"/>` +
      `<circle cx="${m.waxing ? 118 : 82}" cy="86" r="7" fill="#d9cfb4" opacity=".55"/><circle cx="${m.waxing ? 108 : 92}" cy="122" r="10" fill="#d9cfb4" opacity=".45"/>`;
  } else if (t.star === 'pleiades') {
    body = field(70, 11) + `<g fill="#bcd2ff" opacity=".08"><ellipse cx="88" cy="104" rx="46" ry="30"/></g>` + PLEIADES.map(([x, y, mg]) => star((88 + x * 1.5).toFixed(1), (104 + y * 1.5).toFixed(1), mg, '#e4ecff')).join('');
  } else if (t.star === 'mizar') {
    body = field(60, 13) + star(92, 104, 2.2) + star(99, 99, 3.9) + star(150, 70, 4.0);
  } else {
    body = field(80, 17) + star(94, 108, 3.1, '#ffd38a') + star(112, 98, 5.1, '#9fb8ff');
  }
  return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(t.label)}"><defs><clipPath id="ep"><circle cx="100" cy="100" r="96"/></clipPath><radialGradient id="eg"><stop offset=".7" stop-color="#0d0e22" stop-opacity="0"/><stop offset="1" stop-color="#0d0e22"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="#14152e"/><g clip-path="url(#ep)">${body}<circle cx="100" cy="100" r="97" fill="url(#eg)"/></g><circle cx="100" cy="100" r="97" fill="none" stroke="#c9a45c" stroke-width="4"/></svg>`;
}
function showEyepiece(e) {
  speech.close();
  const label = e.target.kind === 'moon' ? 'Tonight’s Moon through the telescope, ' + Math.round(e.target.moon.lit * 100) + '% lit' : e.title + ' through the telescope';
  const el = card('eyepiece', `<div class="who name">${esc(e.title)}</div>${eyepieceSvg({ ...e.target, label })}<p><span class="name">${esc(e.who)}:</span> “${esc(e.line)}”</p><div class="row"><button class="primary">Lovely</button></div>`);
  if (e.voice) setTimeout(() => audio.play(e.voice), 700);
  el.onclick = () => el.remove();
}

// ---------- the field journal ----------
const FROG_SVG = `<svg viewBox="0 0 120 90" aria-label="A drawing of a small frog on a pink lily pad"><ellipse cx="60" cy="68" rx="46" ry="14" fill="#8cba7c"/><path d="M60 68 L104 60" stroke="#fff3df" stroke-width="3"/><g transform="translate(88 58)"><ellipse rx="9" ry="5" fill="#ef9fb8" transform="rotate(-30)"/><ellipse rx="9" ry="5" fill="#ef9fb8" transform="rotate(30)"/><ellipse rx="9" ry="5" fill="#f2b3c6" transform="rotate(90)"/><circle r="3.5" fill="#ffe3a0"/></g><ellipse cx="54" cy="56" rx="20" ry="13" fill="#7dab58"/><ellipse cx="54" cy="62" rx="9" ry="5" fill="#efe6a6"/><circle cx="45" cy="45" r="6" fill="#94bf68"/><circle cx="63" cy="45" r="6" fill="#94bf68"/><circle cx="46" cy="44" r="2.4" fill="#2d2535"/><circle cx="62" cy="44" r="2.4" fill="#2d2535"/><path d="M48 54 Q54 57 60 54" fill="none" stroke="#4a3f5c" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="36" cy="66" rx="9" ry="4" fill="#7dab58"/><ellipse cx="72" cy="66" rx="9" ry="4" fill="#7dab58"/></svg>`;
function openJournal() {
  const found = Object.entries(garden.journal);
  $('entries').innerHTML = found.length ? found.map(([id, e]) => {
    const j = JOURNAL[id]; if (!j) return '';
    const date = new Date(e.foundAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
    return `<div class="entry">${id === 'pondFrog' ? FROG_SVG : ''}<div><h3 class="name">${esc(j.title)}</h3><p class="meta">${esc(j.place)} · ${esc(j.when)} · noted ${esc(date)}</p><p>${esc(j.note)}</p><p class="soft">${esc(j.angler)}</p></div></div>`;
  }).join('') : `<p>Nothing noted yet. The planet is full of small lives. There’s no hurry.</p>`;
  $('journal').hidden = false;
}

// ---------- saves ----------
let lastSaveNote = '';
let saves = { ok: 0, failed: 0 }, lastPush = Promise.resolve();
// reopen the page once the account copy has the latest garden (or after three seconds)
// The phone's graphics have forgotten the garden, which can happen while you're in another app. There's no second copy to send them (D-152),
// so it's saved and opened again. Not twice in a row, or a phone that can't manage would go round and round
function startAgain() {
  writeSave(); let last = 0; try { last = +sessionStorage.getItem('wsh-again') || 0; sessionStorage.setItem('wsh-again', Date.now()); } catch { /* no storage, no memory of it */ }
  if (Date.now() - last > 60000) location.reload(); else { errors.push('the garden’s pictures were lost' + (graphics?.note() ? ' · ' + graphics.note() : '')); showError(); }
}
const reopen = () => { writeSave(); if (TRY) leaveTestRoom(); Promise.race([lastPush, new Promise(r => setTimeout(r, 3000))]).then(() => location.reload()); };
// a short note of each evening, kept with the garden, so the results card can show what carried over
function noteEvening() {
  if (!game || !garden) return;
  const vis = game.visit, h = garden.history || (garden.history = []);
  let e = h.find(x => x.evening === garden.visits);
  if (!e) { e = { evening: garden.visits, startedAt: new Date().toISOString() }; h.push(e); while (h.length > 8) h.shift(); }
  Object.assign(e, { played: Math.round(vis.time), scene: vis.scene || 'first', talked: vis.talkCount, asked: [...vis.asked], frog: vis.frogFoundThisVisit, sat: Math.round(vis.sitTime) });
}
// on this device, and nothing more: no note of the evening, and no account copy
function keepGarden(g) {
  if (TRY && !(HOST === 'web' && dressTest)) return { ok: true };
  if (HOST === 'web' && dressTest?.trouble.save) { dressTest.trouble.save = false; return { ok: false, error: 'pretend' }; }
  const r = store.save(g);
  if (r.ok) saves.ok++; else saves.failed++;
  return r;
}
function writeSave() {
  noteEvening();
  if (TRY) { lastSaveNote = 'This is a pretend garden in the test room, so nothing here is kept. Your own garden is safe.'; return { ok: true }; }
  const r = keepGarden(garden);
  const withAccount = account.status === 'none' || account.status === 'found' || account.status === 'damaged';
  if (r.ok && withAccount && !mirrorHeld) lastPush = mirror.push(encode(forMirror(garden), store.seq));
  lastSaveNote = !store.persistent && !withAccount ? 'This viewer keeps no saved data, so this garden lasts only while the page is open. Save a copy to keep it.'
    : r.ok || withAccount ? 'Your garden is saved' + (withAccount ? (store.persistent ? ' on this device and with your account.' : ' with your account.') : ' on this device.')
    : 'The last save didn’t go through (' + r.error + '). Your previous save is safe. Save a copy to be sure.';
  return r;
}
// the private host can offer the file as a download; ask once, early, and fall back to copying the text
let downloadsP = null;
const downloads = () => downloadsP || (downloadsP = (async () => { if (HOST !== 'claude') return null; try { return (await window.claude?.use?.('downloads')) || null; } catch { return null; } })());
setTimeout(downloads, 0);
async function exportGarden() { writeSave(); const text = store.exportText(garden); if (!await handOver(text)) { $('export-box').hidden = false; $('export-text').value = text; } }
/** Gives you a garden's text as a file. False if this viewer won't */
async function handOver(text) {
  const name = 'where-stars-hatch-garden-' + new Date().toLocaleDateString('en-CA') + '.json';
  try {
    const dl = await Promise.race([downloads(), new Promise(r => setTimeout(() => r(null), 1500))]);
    if (dl) { await dl.save({ filename: name, data: text }); return true; }
    if (HOST !== 'claude') {   // an ordinary browser saves the file itself
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
    }
  } catch { /* fall back to copying the text */ }
  return false;
}

// ---------- the toolbox (D-197) ----------
// Everything that isn't one of the books or the door: one small tray, shut until it's asked for, and shut again once you've chosen
const toolsOpen = () => !$('tools').hidden;
function toolbox(open) {
  if (open === toolsOpen()) return; const inside = $('tools').contains(document.activeElement);
  if (open) showView(game.camera.view); $('tools').hidden = !open; $('tools-btn').setAttribute('aria-expanded', String(open)); $('game').classList.toggle('tools', open);
  if (inside) $('tools-btn').focus({ preventScroll: true }); if (open) note('tools'); else note('shut');
}
function showView(view) { for (const b of document.querySelectorAll('[data-view]')) { b.classList.toggle('on', b.dataset.view === view); b.setAttribute('aria-pressed', String(b.dataset.view === view)); } }
/** What's been tried on the Test room's checklist for this (2.22): counts, and nothing about where or when */
const tried = {}, note = k => { if (TEST_ROOM && TRY) tried[k] = (tried[k] || 0) + 1; };
/** Left alone for a few seconds, the circle folds down to a small one in its corner. A touch brings it back, centred under your thumb */
function restStick() {
  const small = !stickHeld && performance.now() - stickAt > 5000; if (small === stickSmall) return; stickSmall = small;
  $('stick').style.transition = reduced() ? 'none' : ''; $('stick').classList.toggle('idle', small);
}
const handsOnStick = () => stickHeld || keys.size > 0;

// ---------- input ----------
function bindInput() {
  const stick = $('stick'), knob = $('knob'), canvas = $('scene');
  let stickId = null, from = null;
  const stickDone = () => { stickId = null; from = null; if (stickHeld) stickAt = performance.now(); stickHeld = false; input.x = input.y = 0; knob.style.transform = stick.style.translate = ''; };
  dropStick = () => { stickDone(); keys.clear(); toolbox(false); };
  const stickMove = e => {
    const r = stick.getBoundingClientRect(), cx = from ? from[0] : r.left + r.width / 2, cy = from ? from[1] : r.top + r.height / 2, max = stick.offsetWidth / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    input.x = dx / max; input.y = -dy / max; if (Math.hypot(input.x, input.y) > 0.15 && game?.player.auto?.then === 'ground') note('stick');
    if (!indoors && !moving && !test) ordinary?.steer(input.x, input.y);
  };
  stick.addEventListener('pointerdown', e => {
    stickId = e.pointerId; stickHeld = true; stick.setPointerCapture(e.pointerId);
    if (stickSmall) { from = [e.clientX, e.clientY]; stick.style.transition = 'none'; stickSmall = false; stick.classList.remove('idle'); const r = stick.getBoundingClientRect(); stick.style.translate = `${e.clientX - r.left - r.width / 2}px ${e.clientY - r.top - r.height / 2}px`; }      // where your thumb landed is the middle, so a touch alone goes nowhere
    stickMove(e); e.preventDefault();
  });
  stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickMove(e); });
  const stickEnd = e => { if (e.pointerId !== stickId) return; stickDone(); toolbox(false); };
  stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);

  // calm camera gestures (founder test, P3-04A): a 12 px dead zone, an 8% pinch threshold; a short
  // touch that barely moves is a tap on whatever is under the finger
  const touches = new Map(); let pinch = null, holdTimer = 0;
  clearGestures=()=>{
    clearTimeout(holdTimer);clearTimeout(tapped);tapped=null;
    for (const id of touches.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    touches.clear(); pinch=null;
  };
  const DEAD = 12, TURN = 0.0045, TILT = 0.003, SLOWER = 0.72;      // with nobody held and nowhere to sit, it turns less for the same finger (D-089)
  canvas.addEventListener('pointerdown', e => {
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), live: false, tap: touches.size === 0, left: e.pointerType === 'touch' && e.clientX < innerWidth / 2 });      // indoors the left thumb walks and the right one looks
    for (const t of touches.values()) { t.sx = t.x; t.sy = t.y; t.live = false; if (touches.size > 1) t.tap = false; }
    pinch = null; canvas.setPointerCapture(e.pointerId);
    // press and hold on the hatchling, the Angler, Mrs. Birdsong or Button opens Look Closer (D-031); an ordinary tap keeps its meaning
    clearTimeout(holdTimer);
    if (!(HOST === 'web' && photo?.on) && touches.size === 1) { const id = e.pointerId, x = e.clientX, y = e.clientY; holdTimer = setTimeout(() => { const t = touches.get(id); if (!(HOST === 'web' && photo?.on) && t && t.tap && !t.live && pickAt(x, y)) { const who = { hatchling: '', birdsong: 'birdsong', angler: 'angler', gardener: 'gardener', juniper: 'juniper', button: 'button', player: 'player' }[pickAt(x, y).id]; if (who != null) { t.tap = false; openCloser(who); } } }, 550); }
  });
  canvas.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t) return;
    const px = t.x, py = t.y; t.x = e.clientX; t.y = e.clientY;
    if (touches.size === 1) {
      if (!t.live) { if (Math.hypot(t.x - t.sx, t.y - t.sy) < DEAD) return; t.live = true; t.tap = false; t.lead = lead(3); t.lead.start(t.x, t.y); return; }
      if (indoors && t.left && !photo?.state.frozen) return; const m = t.lead.pull(t.x, t.y); if (!m) return; if (indoors) rooms.cam.turn(m[0] * TURN, m[1] * TILT); else { const k = game.held || game.player.mode === 'sitting' ? 1 : SLOWER; game.turnCamera(m[0] * TURN * k, m[1] * TILT * k); }
    } else if (touches.size === 2) {
      const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (!pinch) { pinch = { start: d, last: d, live: false }; return; }
      if (!pinch.live) { if (Math.abs(d / pinch.start - 1) < 0.08) return; pinch.live = true; pinch.last = d; return; }
      (indoors ? rooms.cam : game).zoom((pinch.last / d) ** 0.75); pinch.last = d;
    }
  });
  const end = e => {
    const t = touches.get(e.pointerId);
    touches.delete(e.pointerId); pinch = null;
    for (const o of touches.values()) { o.sx = o.x; o.sy = o.y; o.live = false; }
    if (t?.tap && e.type === 'pointerup' && performance.now() - t.t < 450) tapAt(e.clientX, e.clientY);
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => { (indoors ? rooms.cam : game).zoom(Math.exp(e.deltaY * 0.001)); e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA') return;
    const key = e.key.toLowerCase();
    keys.add(key);
    if (!indoors && !moving && !test && /^(w|a|s|d|arrow(up|down|left|right))$/.test(key)) ordinary?.steer(1, 0);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  const ring = $('pour'); ring.setAttribute('aria-label', TEA_TEXT.ring); $('also').onclick = () => roomAct('nook:');
  ring.onpointerdown = e => { if (pouring) return; pouring = 1; held = 0; ring.setPointerCapture(e.pointerId); };
  ring.onpointerup = ring.onpointercancel = ring.onlostpointercapture = () => { pouring = 0; };
  ring.onclick = e => { if (!e.detail || held <= 0.2) roomAct('room:pour'); };      // a tap, or the keyboard
  $('action').onclick = () => { const id = $('action').dataset.id;
    if (HOST === 'web' && (id==='play:roll' || id==='play:watch')) {
      if (offer) return joinPlay(offer);
      if (!available() || !game.invite.offer()) return;
    }
    if (id) { if (indoors) roomAct(id); else { if (id === 'door') ordinary?.tap(); game.act(id); } } };
  for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => {
    if (far && b.dataset.view === 'planet') return far.open();
    showView(game.setView(b.dataset.view));
  };
  $('tools-btn').onclick = () => toolbox(!toolsOpen());
  $('tools').addEventListener('click', e => { if (e.target.closest('button')) toolbox(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && toolsOpen() && veils.every(el => el.hidden)) { e.preventDefault(); e.stopImmediatePropagation(); toolbox(false); $('tools-btn').focus({ preventScroll: true }); } }, true);
  $('pocket').addEventListener('click', e => { const b = e.target.closest('#pocket > button'); if (!b || b.id === 'tools-btn') return; note({ 'chart-btn': 'chart', 'bond-btn': 'bond', 'home-btn': 'door' }[b.id]); toolbox(false); });
  $('journal-btn').onclick = openJournal;
  $('bond-btn').onclick = openBond;
  $('home-btn').onclick = () => { if (indoors) leaveCottage(); else { ordinary?.tap(); game.act('home'); } };
  let playback;
  photo = createPhoto({ R, rooms, game: () => game, indoors: () => indoors, reduced, audio, print,
    pause(on) {
      if (!on) game?.resetFollow();
      clearTimeout(tapped); tapped = null; dropStick(); keys.clear(); stamp = 0;
      if (on) playback = R.playback(0); else R.playback(playback);
    },
  });
  $('bond').addEventListener('click', e => { const b = e.target.closest('[data-aspect]'); if (b && garden.charts && garden.birth) openChart(garden, { aspect: +b.dataset.aspect }); });
  pocketState();
  $('chart-btn').onclick = () => openChart(garden);
  bindCloser();
  $('birth-sync').onchange = e => { garden.birthSync = e.target.checked; savePending = clock + 0.1; };
  $('menu-btn').onclick = openMenu;
  for (const b of document.querySelectorAll('.veil [data-close]')) b.onclick = () => { b.closest('.veil').hidden = true; };
  for (const el of document.querySelectorAll('.veil')) el.addEventListener('click', e => { if (e.target === el && !(speed && el.id === 'results')) el.hidden = true; });
  for (const box of document.querySelectorAll('[data-set]')) box.onchange = () => {
    const k = box.dataset.set; garden.settings[k] = box.checked;
    if (['music','voices','sounds'].includes(k)) audio.set(k, box.checked);
    if (k === 'cozyDecor' || k === 'festiveDecor') applyGardenDecor();
    savePending = clock + 0.1;
  };
  $('export').onclick = exportGarden;
  $('export-copy').onclick = async () => { try { await navigator.clipboard.writeText($('export-text').value); $('export-copy').textContent = 'Copied'; } catch { $('export-text').select(); $('export-copy').textContent = 'Selected: copy it'; } };
  $('import-btn').onclick = () => { $('import-box').hidden = false; };
  $('import-file').onchange = async e => { const f = e.target.files[0]; if (f) { $('import-text').value = await f.text(); checkImport(); } };
  $('import-check').onclick = checkImport;
  $('title-btn').onclick = reopen;
  $('results-btn').onclick = () => { $('founder').hidden = true; showResults(); };
  if (TEST_ROOM && HOST === 'web' && ordinary) {
    $('loading-report').hidden = false;
    $('loading-report').onclick = () => {
      $('founder').hidden = true;
      $('copy').textContent = 'Copy results';
      $('results').querySelector('h2').textContent = 'Loading report';
      $('results').querySelector('.ask').hidden = true;
      $('report').textContent = ['Where Stars Hatch · loading · ' + BUILD_ID, launchLine(T),
        ...ordinary.report(), ...loading.report()].join('\n');
      $('results').hidden = false;
    };
  }
  if (TEST_ROOM) $('speed-note').textContent = SPEED_CHECK;
  $('test-btn').hidden = $('long-test').hidden = !TEST_ROOM;
  $('test-btn').onclick = () => startTest();
  $('long-test').onclick = () => startTest(true);
  // for the founder's tests only: the Bond Book's pace takes evenings, so this lets the next habit show now
  $('habit-btn').onclick = () => { $('founder').hidden = true; showHabit(); };
  // for the founder's tests only: growing up waits on every Bond Book page; this makes it sleepy now. It is for
  // good, like real growth, so the first tap asks and the second does it
  let growArmed = 0;
  $('grow-btn').onclick = () => {
    if (!growArmed) { growArmed = setTimeout(() => { growArmed = 0; $('grow-btn').textContent = 'Grow it up now'; }, 5000); $('grow-btn').textContent = 'Tap again: it grows up for good'; return; }
    clearTimeout(growArmed); growArmed = 0; $('grow-btn').textContent = 'Grow it up now';
    $('founder').hidden = true;
    const name = garden.hatched?.name || 'Your hatchling';
    showHint(game.act('grow:test') ? `${name} is getting sleepy. Follow it home to its cushion by the door, and tuck it in.` : garden.hatched?.stage === 'budling' ? `${name} has already grown up.` : `${name} is already asleep by the door.`);
  };
  // for the founder: the budlings made so far, each but their own little one's once it has grown into it
  for (const fam of Object.keys(BUDLINGS)) {
    const b = document.createElement('button'); b.textContent = `See the ${fam} budling`; b.dataset.budling = fam;
    b.onclick = () => { $('founder').hidden = true; previewBudling(fam); };
    $('preview-row').append(b);
  }
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('report').textContent); $('copy').textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents($('report')); getSelection().removeAllRanges(); getSelection().addRange(r); $('copy').textContent = 'Selected: copy it'; }
    setTimeout(() => { $('copy').textContent = speed ? 'Copy speed report' : 'Copy results'; }, 2500);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { rooms.noTea(); pouring = 0; if (speed) interrupted = true; writeSave(); audio.suspend(); } else audio.resume(); stamp = 0; });
  addEventListener('pagehide', () => writeSave());
}
function showHabit() {
  const kind = game.act('quirk:test'), name = garden.hatched?.name || 'Your hatchling';
  const how = { anywhere: 'stop anywhere out in the open for a moment', 'after a cuddle': 'give it a cuddle', 'the frog at dusk': 'stand by the dock at dusk, when the frog is out',
    'the hilltop': 'go up to the hilltop and pause there', 'the dock bench': 'go to the dock bench and let it hop up beside the Angler', 'the pond’s edge': 'pause by the pond’s edge', 'the orchard': 'pause in the orchard' };
  showHint(kind ? `${name} will show you its next habit: ${how[WHERE[kind]]}.` : `Every page is already in the Bond Book.`);
}
function rayAt(x, y) { const c = $('scene').getBoundingClientRect(), p = photo?.state.pose || (indoors ? room.camera : game.tripod || game.frame.camera); return screenRay(p, p.fov || R.wide, c.width / c.height, (x - c.left) / c.width, (y - c.top) / c.height); }
const pickAt = (x, y) => { const hit = indoors ? null : pick(rayAt(x, y), game.targets()); return hit?.id === 'player' && (!parts.player?.grips || photo?.on) ? null : hit; };
let tapped = null;
function tapAt(x, y) {
  if (toolsOpen()) return toolbox(false);      // a tap outside it shuts it, and that's all it does
  if (photo?.on) note('photo');
  if (speech.open && !photo?.state.frozen) { speech.turn(); return; }
  if (photo.tapped(x / innerWidth, y / innerHeight)) return;
  // indoors one tap walks somewhere or sits you down, and two look closely at a thing, so the first waits a moment to see if there's a second
  if (indoors) { const ray = rayAt(x, y); if (tapped) { clearTimeout(tapped); tapped = null; rooms.tapTwice(ray); return; } tapped = setTimeout(() => { tapped = null; if (!indoors || photo?.state.frozen) return; const hit = pick(ray, rooms.targets(), 0.02); if (hit) roomAct(hit.id); else rooms.tapFloor(ray); }, 300); return; }
  const hit = pickAt(x, y); if (hit?.id === 'player') offerYou(); else if (hit) { if (hit.id === 'door') ordinary?.tap(); game.tap(hit.id); } else walkThere(x, y);
}
/** The ground: you walk there (D-197). The sky, the water, or any time it isn't yours to walk: the camera only lets go of whoever it had */
function walkThere(x, y) {
  const going = game.player.auto?.then === 'ground', free = !photo?.on && !moving && !test && !far?.up && !liveDrawer?.open && !handsOnStick();
  if (free && game.strollTo(rayAt(x, y))) note(!garden.settings.sounds && reduced() ? 'hushed' : going ? 'again' : 'walk'); else { game.letGo(); if (free) note('nowhere'); }
}
function openMenu() {
  writeSave();
  $('save-status').textContent = lastSaveNote + ' ' + summary(garden).text + '.';
  for (const box of document.querySelectorAll('[data-set]')) box.checked = box.dataset.set === 'reducedMotion' ? reduced() : !!garden.settings[box.dataset.set];
  $('export-box').hidden = true; $('import-box').hidden = true; $('import-preview').innerHTML = '';
  $('keep-menu').hidden = !!TRY;
  $('births-menu').hidden = !garden.birth || !!TRY; $('birth-sync').checked = !!garden.birthSync;
  $('menu').hidden = false;
}
/** The founder's own sheet, from the Test room alone */
const founderReady = () => TEST_ROOM && !!game && !speed && !test;
function openFounder() {
  if (!founderReady()) return;
  $('grow-row').hidden = !garden.hatched || (garden.hatched.stage && garden.hatched.stage !== 'hatchling') || !!game.opening;
  const own = b => parts.creatureFamily === b.dataset.budling && parts.creatureStage === 'budling';
  for (const b of $('preview-row').children) b.hidden = own(b);
  $('preview-row').hidden = !garden.hatched || !garden.charts?.a || !garden.birth || !!game.opening || [...$('preview-row').children].every(own);
  $('founder').hidden = false;
}
function checkImport() {
  const p = store.preview($('import-text').value), out = $('import-preview');
  if (!p.ok) { out.innerHTML = `<p style="color:#a2394a">${esc(p.error)}</p>`; return; }
  const when = p.savedAt ? new Date(p.savedAt).toLocaleString() : 'an unknown time';
  out.innerHTML = `<p><b>This copy:</b> ${esc(p.summary.text)}, saved ${esc(when)}.</p><p class="soft">Bringing it back replaces the garden you’re playing now (${esc(summary(garden).text)}).</p><div class="row"><button class="primary" id="adopt">Replace my garden with this copy</button></div>`;
  $('adopt').onclick = () => {
    const r = store.adopt(p.data);
    if (r.ok && !mirrorHeld) lastPush = mirror.push(encode(forMirror(p.data), store.seq));
    out.innerHTML = r.ok ? '<p>Done. The page will reopen with that garden.</p>' : `<p style="color:#a2394a">It didn’t save: ${esc(r.error)}. Nothing was changed.</p>`;
    if (r.ok) Promise.all([lastPush, new Promise(r => setTimeout(r, 1200))]).then(() => location.reload());
  };
}

// ---------- timing: free play and the two speed routes ----------
const line = (label, r) => r ? `${label}: ${r.frames} frames over ${Math.round(r.seconds)} s, average ${r.fps.toFixed(1)} fps, typical frame ${r.median.toFixed(1)} ms, slowest 5% ${r.p95.toFixed(1)} ms, worst ${r.worst.toFixed(1)} ms, ${(r.slow * 100).toFixed(1)}% of frames slower than 30 fps` : label + ': not run yet';
const weigh = when => lastMemory.push([when, R.memory()]);
let gettingReady = false;
async function startTest(long = false) {
  if (!TEST_ROOM || speed || gettingReady || moving) return;
  gettingReady = true;
  try {
    if (savePending) { savePending = 0; writeSave(); }
    await Promise.race([lastPush, blink(3000)]);
    sessionStorage.setItem(SPEED_KEY, JSON.stringify({ long, seconds: Math.round(played), outfit: TRY?.outfit }));
    location.reload();
  } catch {
    gettingReady = false;
    showHint('Allow tab storage to run a speed test.');
  }
}

let played = 0, interrupted = false;
// Changes her clothes back and forth where she stands, for her phone: how long each takes, what the next two seconds were like and what stays in memory
async function swapTest() {
  const was = TRY.outfit, other = YOU.OUTFITS.find(o => o.key === was && o.file) || YOU.OUTFITS[1], rows = [];
  const count = () => { const m = R.memory(), y = R.gardenPeople().find(p => /player/i.test(p.name)); return 'draw calls ' + R.stats().drawCalls + ', her triangles ' + (y?.triangles ?? 'n/a') + ', memory ' + ((m.pictures + m.shapes) / 1048576).toFixed(1) + ' MB'; };
  // A slow frame can outlast the sample. Let the new draw replace the retired
  // meshes in the camera list before counting, without extending the timing window.
  async function sample(label) {
    const redrawn = new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    await blink(2000);
    const result = timing.take();
    await redrawn;
    const skin = parts.player.outfit()?.patch?.coverage;
    // These two draws share her layer. Break them out without adding them to the camera total again.
    const detail = skin ? ', exposed skin ' + skin.triangles + ' triangles, ' + skin.strands + ' fibres (' + skin.strands * 6 + ' triangles)' : '';
    rows.push(line(label, result) + ' · ' + count() + detail);
  }
  await applyTrial({ ...TRY, outfit: 'default' }); await blink(1500); timing.open();
  await sample('Before');
  async function change(o, direct = false) {
    const before = parts.player.dressed;
    timing.open(); const from = performance.now();
    await applyTrial({ ...TRY, outfit: o.key });
    const ms = Math.round(performance.now() - from);
    await sample(o.label + ' on in ' + ms + ' ms' + (direct ? ', straight from ' + YOU.outfitOf(before).label : ''));
  }
  for (let i = 0; i < 8; i++) await change(i % 2 ? YOU.OUTFITS[0] : other);
  // Compare the selected outfit directly with each of the others in both directions.
  await change(other, true);
  for (const peer of YOU.OUTFITS.filter(o => o.file && o !== other)) {
    await change(peer, true);
    await change(other, true);
  }
  await applyTrial({ ...TRY, outfit: was });
  $('report').textContent = ['Where Stars Hatch · clothes test · ' + BUILD_ID, navigator.userAgent, innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '× · hair ' + TRY.hair, ...rows, 'Errors: ' + errors.length].join('\n');
  $('results').querySelector('.ask').hidden = true; $('results').querySelector('h2').textContent = 'Clothes report'; $('copy').textContent = 'Copy clothes report'; $('results').hidden = false;
}
async function runSpeed() {
  const notes = [], changes = []; let drawn = 'n/a';
  let missing = false;
  const skipped = label => { notes.push(label); missing = true; };
  const detail = (label, result) => {
    const { width, height } = R.stats();
    if (!result) missing = true;
    notes.push(line(label, result) + ' · ending at ' + width + ' × ' + height + ' at ' + Math.round(100 * pace.fine) + '%');
  };
  const reset = place => {
    ({ game, garden } = speedStop(place, { reducedMotion: reduced(), stroll: HER.STROLL }));
    game.rooms.open = !!parts.cottage;
    stamp = 0;
  };
  const jam = label => {
    const state = model => model?.jamEnabled == null ? 'unavailable' : model.jamEnabled ? 'ON' : 'off';
    if (parts.player?.jamEnabled == null || parts.creature?.jamEnabled == null) missing = true;
    notes.push(label + ' marmalade · sleeve ' + state(parts.player) + ', face ' + state(parts.creature));
  };
  const waitFor = async (ready, seconds) => {
    const until = performance.now() + seconds * 1000;
    while (!ready() && performance.now() < until) await blink(100);
    return ready();
  };
  $('game').inert = true;
  await pictured;
  const pending = () => [
    !parts.cottage && 'cottage', !T.playerReady && 'player',
    (!T.anglerReady || !parts.angler.whole()) && 'Angler'
  ].filter(Boolean);
  loadMark('benchmarkWait');
  await waitFor(() => !pending().length, 25);
  loadMark('benchmarkReadyCheckEnd');
  // Fetch Planet before the clock starts.
  if (far) {
    loadMark('benchmarkPlanetStart');
    const word = setTimeout(() => showCaption('A few pictures to fetch first. Then the walk begins.'), 700);
    try { await Promise.race([far.fetch().catch(() => {}), blink(40000)]); }
    finally { clearTimeout(word); loadMark('benchmarkPlanetEnd'); }
  }
  // Planet can take long enough for late models to finish. Check at the actual start.
  loadMark('benchmarkRecheck');
  if (!await waitFor(() => !pending().length, 15)) skipped('Still loading at walk start: ' + pending().join(', '));
  loadMark('benchmarkRecheckEnd');
  reset('garden');
  const startSize = () => {
    const { width, height } = R.stats();
    return { width, height, changes: changes.length };
  };
  const firstSize = startSize(), walkStart = Math.round(performance.now());
  let repeatSize;
  let firstLap = null, repeat = false;
  lastTest = lastFar = null; lastRooms = []; lastMemory = []; farShapes = 0; weigh('garden'); timing.open(); let t = 0, busy = false; const span = s => blink(s * 1000);
  // 0–12 s jog toward the dock, 12–20 s the camera circles, 20–25 s close-up, five seconds from far away, then twice into the cottage, up to the
  // loft and down again. Each is counted by itself, and so is the wait at the door
  // The shortest sample still covers 0.6 seconds.
  const measure = async keys => {
    costing = true;
    try {
      return await compareCosts(keys, async key => {
        const restore = key === 'half resolution' ? (R.fine(0.5), () => R.fine(pace.fine)) : R.without(key);
        try {
          await span(0.2);
          timing.open();
          const from = performance.now();
          await span(0.6);
          while (sampling(performance.now() - from, timing.frames)) await blink(40);
          return timing.take();
        } finally { restore(); }
      });
    } finally { costing = false; }
  };
  const rest = async () => {
    lastTest = timing.take(); detail('Garden walk', lastTest);
    if (speed.long) jam('Garden');
    weigh('after the walk');
    if (game.camera.view === 'closer') game.setView('closer');      // choosing it again puts it back
    roomCosts = []; lastCosts = [];
    await span(1);
    peopleDrawn = R.gardenPeople(); drawn = R.stats().drawCalls;
    lastCosts = await measure(['people', 'half resolution']);
    if (far) far.open({ clouds: false }); else game.setView('planet');
    for (let i = 0; i < 60 && far && !far.up && far.state !== 'shut'; i++) await span(0.25);      // being put together
    if (far && !far.up) far.giveUp();
    if (!far || far.up) { await span(0.6); timing.open(); await span(5); lastFar = timing.take(); detail('Planet', lastFar); farShapes = far?.view?.triangles || 0; weigh('from far away'); }
    if (far?.up) far.close({ clouds: false }); else if (game.camera.view === 'planet') game.setView('planet'); await span(1.5); stamp = 0;
    for (const visit of ['first', 'second']) {
      if (!game.rooms.open) break; const from = performance.now(); await enterCottage(); if (!indoors) break; const door = performance.now() - from;
      timing.open(); await span(1); rooms.act('room:stairs'); await span(7); rooms.act('room:stairs'); await span(7); const result = timing.take();
      lastRooms.push([visit, door, result]);
      detail('Cottage ' + visit + ' · door ' + Math.round(door) + ' ms', result);
      if (speed.long) jam('Cottage ' + visit);
      weigh('cottage, ' + visit + ' visit');
      if (indoors && visit === 'first') roomCosts = await measure(['shingles', 'furniture', 'shell', 'roof', 'half resolution']);
      if (indoors) await leaveCottage(); await span(2); weigh('garden again');
    }
    if (speed.long) {
      for (const [place, name] of [['moongarden', 'The Gardener'], ['orchard', 'Juniper']]) {
        reset(place);
        await span(2);
        const drawn = () => R.gardenPeople().find(p => p.name === name && p.triangles > 0);
        if (!await waitFor(drawn, 15)) { skipped(name + ' not drawn'); continue; }
        timing.open(); await span(10); detail(name, timing.take());
        notes.push(costLine(name, await measure([name])));
      }
      parts.callHer?.();
      reset('hill');
      const invited = await waitFor(() => parts.nest && game.birdsong.mayAsk(), 15);
      if (invited) game.act('nest:in');
      if (invited && await waitFor(() => game.nestVisit.phase === 'inside', 35)) {
        timing.open(); await span(10); detail('Inside the Nest', timing.take());
        game.act('nest:out');
        await waitFor(() => !game.nestVisit.on, 20);
        jam('After the Nest (expected on)');
      } else skipped('Nest visit unavailable');
    }
    reset('garden');
    repeatSize = startSize();
    t = 0; repeat = true; busy = false; timing.open();
  };
  const over = failed => {
    timing.take(); test = null;
    // Only timing, device and rendering diagnostics belong here. Never copy the general results.
    const report = [
      'Where Stars Hatch · ' + (speed.long ? 'long' : 'short') + ' speed test · ' + BUILD_ID,
      R.name + ' ' + R.version + ' · ' + navigator.userAgent,
      innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '× · winter, dry, 18:00',
      'Outfit: ' + YOU.outfitOf(parts.player?.dressed).label + ' · draw calls ' + drawn,
      'Play before launch: ' + speed.seconds + ' s · first picture to walk: ' + (walkStart - T.firstFrame) + ' ms',
      'Benchmark only · scripted waits and walk',
      launchLine(T, walkStart),
      ...(loading?.report() || []),
      ...(graphics?.report() || []),
      'First picture after reload: ' + T.firstFrame + ' ms · music ' + (audio.info().playing ? 'on' : 'off'),
      'Drawing scale changes since walk began: ' + (changes.join(', ') || 'none'),
      ...notes, costLine('Garden', lastCosts), costLine('Cottage', roomCosts),
      'Garden triangles: ' + peopleDrawn.map(p => p.name + ' ' + (p.enabled ? p.triangles : 'off')).join(', '),
      'Planet triangles: ' + farShapes, memoryLine(lastMemory),
      hitchLine(hitches.list),
      'Errors: ' + errors.length,
      interrupted ? 'Game left the foreground. Please repeat.' : failed || missing || !lastTest || !lastFar || lastRooms.length !== 2 ? 'Incomplete or interrupted. Please repeat.' : 'A slower repeat can suggest heat. Temperature is unavailable.'
    ];
    $('game').inert = false;
    $('report').textContent = report.join('\n');
    $('results').querySelector('.ask').hidden = true;
    $('results').querySelector('h2').textContent = 'Speed report';
    $('copy').textContent = 'Copy speed report';
    const back = $('results').querySelector('[data-close]');
    back.textContent = 'Return to my game';
    back.onclick = () => location.reload();
    $('results').hidden = false;
  };
  const prepared = played;
  test = {
    resized() { changes.push(Math.round(played - prepared) + ' s ' + Math.round(100 * pace.fine) + '%'); },
    tick(dt, inp) {
      if (busy) return;
      t += dt;
      if (t >= 6 && (repeat || !firstLap)) {
        if (repeat) {
          const finalLap = timing.take();
          detail('Garden repeat, first six seconds', finalLap);
          if (firstLap && finalLap) notes.push(lapChange(firstLap, finalLap, firstSize, repeatSize, startSize()));
          if (speed.long) jam('Fresh garden after Nest');
          over(false); return;
        }
        firstLap = timing.peek();
        firstSize.changed = changes.length !== firstSize.changes;
        detail('Garden start, first six seconds', firstLap);
      }
      if (t < 12) inp.dir = game.testHeading(); else if (t < 20) game.turnCamera(dt * Math.PI * 2 / 8, 0); else if (t < 25) { if (game.camera.view !== 'closer') game.setView('closer'); }
      else { busy = true; rest().catch(err => { console.error(err); over(true); }); }
    }
  };
}
function showResults() {
  $('results').querySelector('h2').textContent = 'Results';
  $('results').querySelector('.ask').hidden = false;
  noteEvening();
  const s = R.stats(), f = n => Math.round(n), vis = game.visit;
  const lines = [
    'Where Stars Hatch · first playable slice · two births, the hatching, the dock and the hill',
    'Engine: ' + R.name + ' ' + R.version + ' · build ' + BUILD_ID + (HOST === 'claude' ? '' : ' (' + HOST + ')'),
    'Device: ' + navigator.userAgent,
    ...(graphics?.report() || []),
    'Screen: ' + innerWidth + ' × ' + innerHeight + ' at ' + devicePixelRatio + '× · drawing ' + s.width + ' × ' + s.height,
    'Scene: world ' + Math.round(sceneTris).toLocaleString('en-US') + ' triangles, grass and moss in view ' + Math.round(R.meadow.triangles).toLocaleString('en-US') + ', ' + DECOR_COUNTS.trees + ' trees · draw calls ' + (s.drawCalls ?? 'n/a'),
    'Sound: ' + audio.info().state + (audio.info().playing ? ', music on' : ', music off'),
    'Companion: ' + creatureInfo,
    'Page open to title: ' + f(T.titleShown) + ' ms · Play to first picture: ' + f(T.firstFrame - T.engineStart) + ' ms',
    line('Free play' + (timing.full ? ', the last while' : ''), timing.recent()),
    line('The garden, 25 seconds', lastTest), (lastTest && far && !lastFar ? 'From far away: the pictures didn’t come in time' : line('From far away, 5 seconds', lastFar)) + (farShapes ? ', ' + farShapes + ' triangles' : ''),
    ...(lastRooms.length ? lastRooms.map(([visit, door, r]) => line('The cottage, ' + visit + ' visit, ' + f(door) + ' ms at the door', r)) : [line('The cottage', null)]), costLine('Garden', lastCosts),
    'Garden triangles before comparisons – ' + (peopleDrawn.map(p => p.name + ' ' + (p.enabled ? p.triangles : 'off')).join(', ') || 'none loaded'), costLine('Cottage', roomCosts), hitchLine(hitches.list), memoryLine(lastMemory), 'Textures: ' + (r => !r?.requested ? 'original' : !r.supported ? 'compressed asked for, not possible here' : r.converted.length + ' compressed, ' + r.fallback.length + ' original')(R.textureReport()),
    'This evening: ' + Math.round(vis.time) + ' s played, clock at ' + clockText(vis.hour) + ', Angler ' + (vis.metAngler ? 'met' : 'not met') + ', frog ' + (vis.frogFoundThisVisit ? 'found tonight' : garden.journal.pondFrog ? 'already in the journal' : 'not found') + ', sat on the bench ' + Math.round(vis.sitTime) + ' s',
    'The hill: ' + (vis.birdsong ? 'Mrs. Birdsong ' + (vis.birdsong.metBirdsong ? 'met' : 'not met') + ', ' + (game.birdsong.occ === 'knit' ? 'knitting' : 'reading') + ' night, now ' + game.birdsong.bird.state + ', telescope ' + (vis.birdsong.looked ? 'looked through' : 'not looked through') + (vis.birdsong.asked.length ? ', asked: ' + vis.birdsong.asked.join(', ') : '') + (vis.birdsong.chartAsked ? ', chart question ' + vis.birdsong.chartAsked + '× (last: ' + vis.birdsong.lastContact + ')' : '') + ' · heard so far: ' + (Object.keys(garden.birdsong?.heard || {}).join(', ') || 'nothing yet') : 'not reached'),
    'Evening ' + garden.visits + (vis.scene ? ' · came back to: ' + vis.scene : '') + ' · the Angler: ' + game.debug.angler.activity + (vis.asked.length ? ', asked: ' + vis.asked.join(', ') : '') + ' · heard so far: ' + (Object.keys(garden.angler.heard || {}).join(', ') || 'nothing yet'),
    'Garden: ' + summary(garden).text + ' · saving ' + (store.persistent ? 'on this device' : 'not on this device') + (mirror.state.written ? ' and with your account' : ''),
    'Saves: opened ' + (loaded.status === 'loaded' || loaded.status === 'recovered' || loaded.status === 'account' ? (loaded.status === 'account' ? 'the account copy,' : loaded.status) + ' save #' + loaded.seq + ' from ' + (loaded.savedAt ? new Date(loaded.savedAt).toLocaleString('en-US') : '?') : loaded.status) + ' · this session ' + saves.ok + ' written' + (saves.failed ? ', ' + saves.failed + ' failed: ' + lastSaveNote : ''),
    'Account copy: ' + account.status + (account.seq ? ' (save #' + account.seq + ')' : '') + (account.why ? ', ' + account.why : '') + ' · ' + mirror.state.written + ' written' + (mirror.state.failed ? ', ' + mirror.state.failed + ' failed: ' + mirror.state.lastError : ''),
    'Evenings: ' + ((garden.history || []).map(e => e.evening + ' (' + e.scene + ', ' + e.played + ' s, talked ' + e.talked + (e.asked?.length ? ', asked ' + e.asked.join('+') : '') + ')').join(' · ') || 'none noted yet'),
    'Births: ' + birthsLine() + ' · chart engine ' + CHART_VERSION,
    'Hatching: ' + hatchLine(),
    'Quirks: ' + (garden.hatched?.quirks ? garden.hatched.quirks.map(q => q.kind + (q.symbolic ? ' (stand-in)' : ' (' + q.planets.join(' ' + q.type + ' ') + ')') + (garden.bond?.pages?.[q.kind] ? ', page found on evening ' + garden.bond.pages[q.kind].visit : ', page not found yet')).join(' · ') + ' · ' + (game.visit.pagesFound || 0) + ' found this evening' : 'none yet'),
    'Growing up: ' + growLine(),
    'Orchard: ' + SEASON + ' · this evening ' + game.orchard.st.shakes + ' shakes, ' + game.orchard.st.given + ' apples shared · in all ' + garden.orchard.shakes + ' shakes, ' + garden.orchard.apples + ' from the basket, ' + garden.orchard.shared + ' shared',
    'Errors: ' + (errors.length ? errors.join(' | ') : 'none'),
  ];
  $('report').textContent = lines.join('\n');
  $('results').hidden = false;
}
// where it is in growing up: its stage, the steps so far and their times, the marks and the portraits kept
function growLine() {
  const H = garden.hatched; if (!H) return 'not hatched yet';
  const G = H.growth || {}, t = iso => (iso ? new Date(iso).toLocaleString('en-US') : null);
  const steps = [['sleepy', 'sleepy'], ['tucked', 'tucked in'], ['grew', 'grew'], ['woke', 'measured']].filter(([k]) => G[k]).map(([k, l]) => l + ' ' + t(G[k]));
  const kept = Object.keys(H.portraits || {});
  return (H.stage || 'hatchling') + (H.stage === 'budling' ? (parts.creatureStage === 'budling' ? ' (its own model, with two code-built buds)' : ' (stand-in: the ' + (parts.creatureFamily || H.family) + ' hatchling a quarter bigger, with two code-built buds)') : '')
    + (steps.length ? ' · ' + steps.join(', ') : ' · not started') + (G.test ? ' · started from the founder menu' : '')
    + ' · marks: ' + doorMarks(H).filter(m => m.reached).map(m => m.stage + (m.date ? ' ' + new Date(m.date).toLocaleDateString('en-CA') : ' (no date)')).join(', ')
    + ' · portraits: ' + (kept.join(', ') || 'none yet') + (game.visit.morning != null && game.visit.scene === 'cushion' ? ' · this visit began in the morning' : '');
}
// the hatchling the two charts made, and whether the opening played tonight
function hatchLine() {
  const h = garden.hatched;
  if (!h) return game.opening ? 'the egg is still on the path (' + game.opening.phase + ')' : 'not yet: no births entered';
  return h.name + ', the ' + h.family + ' family (' + h.element + ' strongest across both charts; star colours ' + (h.elements ? h.elements.a + ' and ' + h.elements.b : h.colours.join(' and ')) + '), hatched ' + new Date(h.at).toLocaleString('en-US') + (game.visit.hatchedTonight ? ' this evening' : '');
}
// what the card says about the births: never the names, dates, times or places themselves
function birthsLine() {
  if (!garden.birth) return 'not entered yet';
  const t = ['a', 'b'].map(k => garden.birth[k].time ? 'time known' : 'time unknown').join(' and ');
  return (garden.birth.sample ? 'the sample couple' : 'two entered') + ' (' + t + '), ' + (garden.birthSync ? 'kept with the account too' : 'kept on this phone only');
}
// local layout checks: __wsh.lookAtDock(x, y, z, tx, ty, tz) frames the dock from a point in its frame
const lookAtDock = (x, y, z, tx = -0.4, ty = 0.4, tz = 0) => { window.__wsh.debugCam = { pos: place(DOCK.frame, x, y, z), target: place(DOCK.frame, tx, ty, tz), up: DOCK.frame.u }; };
// and __wsh.lookAtCottage(x, y, z, tx, ty, tz) the cottage door, its doorframe and the cushion
const lookAtCottage = (x, y, z, tx = -0.5, ty = 0.9, tz = 1.7) => { window.__wsh.debugCam = { pos: place(COTTAGE_FRAME, x, y, z), target: place(COTTAGE_FRAME, tx, ty, tz), up: COTTAGE_FRAME.u }; };
// from its own middle: x toward the cottage, z across it
const lookAtMoonGarden = (x, y, z, tx = 0, ty = 0.4, tz = 0) => { const F = MOON_GARDEN.frame; window.__wsh.debugCam = { pos: place(F, x, y, z), target: place(F, tx, ty, tz), up: F.u }; };
window.__wsh = { tryout: applyTrial, brush: () => { brushSoon = true; }, wearing: () => { const p = parts.player; return p && { outfit: p.dressed || 'default', hair: p.style, skin: p.skinKey, shadow: !!p.shadeFits, pose: p.state.clip }; }, lookAtMoonGarden, NEST, HILL, errors, grass: () => R.meadow.triangles, grove: () => trees?.triangles, get trees() { return TREES.map(t => t.n); }, closer: who => openCloser(who), get far() { return far; }, spot, tryBird: (name, t) => { birdHeld = [name, t]; }, get parts() { return parts; }, get photo() { return photo; }, print, get R() { return R; }, get nook() { return nook; }, get dressing() { return dressing; }, audio, enterCottage: () => enterCottage(), leaveCottage: () => leaveCottage(), rooms, room: () => room, stats: () => R.stats(), casters: () => R.casters(), abed: ABED, dock: DOCK, favourite: FAVOURITE, hill: PLACES.hill, orchard: ORCHARD, lookAtDock, lookAtCottage, debugCam: null, get game() { return game; }, showResults, startTest, timing, T, store, account, get mirror() { return mirror; }, get garden() { return garden; } };

// ---------- the test room (play testing only) ----------
const LABEL = { family: 'animal', coatA: 'first colour', coatB: 'second colour', markA: 'first Moon mark', markB: 'second Moon mark', earA: 'left ear', earB: 'right ear', tail: 'tail', spot: 'favourite spot', habit: 'habit' };
// Light shapes for everyone's shadows, yours and the neighbours' (D-171). Without them each casts its own, which looks the same and costs more
async function lightShadows() {
  if (HOST !== 'web') return;
  const style = YOU.hairOf(parts.player?.style).file, body = 'resident-player-bare', worn = YOU.outfitOf(parts.player?.dressed).file || '';
  for (const [who, own, hair, clothes = ''] of [[parts.player?.grips && parts.player, body, style, worn], [parts.angler, 'resident-angler', ''], [parts.bird, 'mrs-birdsong-r02', ''], [parts.gardener, 'resident-gardener', ''], [parts.juniper, 'resident-juniper', '']]) {
    const all = own + hair + clothes; if (!who?.shadeWith || who.shaded === all) continue;
    who.shaded = all; who.shadeFits = false;
    try {
      const shadows = await Promise.all([own, hair, clothes].map(k => k && fetchFile(k + '-shade')));
      if (activity) await new Promise(resolve=>R.stage.whenFree(resolve));
      if (who.shaded !== all) continue; // another haircut or change of clothes arrived during the download
      if (!who.shadeWith(...shadows)) throw new Error(own + ' has no light shadow that fits.');
      who.shadeFits = true;
    } catch (error) {
      if (who.shaded === all) who.shaded = '';
      throw error;
    }
  }
}
// a face with nothing chosen for it is left the way she was made
const plainFace = c => c.brow === 'arched' && c.freckles === 'none' && c.beautyMark === 'none';
async function applyTrial(next, place, gameName) {
  activity?.close();
  if (!TRY || !game.rehearse || spot.open || far?.up || moving) throw new Error('Come back to the garden first.');
  const changes = Object.keys(next).filter(k => next[k] !== TRY[k]);
  let message = '';
  if (place) {
    if (indoors && place !== 'cottage') await leaveCottage();
    if (place === 'cottage') {
      await enterCottage();
      if (!indoors) throw new Error('The cottage is still getting ready.');
    } else {
      if (!game.jump(place)) throw new Error('Finish what you are doing before moving.');
      if (place === 'hill' || place === 'nest') parts.callHer?.();
      if (place === 'hill' && game.birdsong.home) message = 'Mrs. Birdsong is indoors. Start a dry afternoon to see her outside.';
    }
  }
  if (changes.some(k => ANIMAL.includes(k))) {
    // Assemble the replacement offscreen. Keep the previous one until the new model is ready.
    const trial = tryoutGarden(next, own?.settings), { hatched, charts, bond } = trial.garden;
    if (!hatched || !garden.hatched) throw new Error('Wait until the egg hatches.');
    const ready = await readyCreature(hatched.family, hatched.stage, hatched.profile);
    if (spot.open || far?.up) { ready.c.entity.destroy(); throw new Error('Come back to the garden first.'); }
    showCreature(ready, false, hatched.profile);
    Object.assign(garden, { hatched, charts, bond }); parts.cottage?.emblem(emblemOf(charts));
    if (indoors) indoorFolk();
    pretend.missed = trial.missed;
    if (trial.missed.length) message = 'The closest match differs in ' + trial.missed.map(k => LABEL[k]).join(' and ') + '.';
    if (next.age === 'budling' && parts.creatureStage !== 'budling') message += HOST === 'web' && modelFor(hatched.family, 'budling').stage === 'budling' ? ' Its own model couldn’t be fetched, so a larger hatchling stands in.' : ' This family still uses a larger hatchling.';
  }
  if (changes.includes('hair')) {
    const style = YOU.hairOf(next.hair);
    await parts.player.changeHair(await fetchFile(style.file), YOU.hairColourOf(next.haircolour));
    parts.player.style = style.key;
    // Keep the full shadow if its smaller copy is unavailable.
    lightShadows().catch(console.error);
  }
  if (changes.includes('haircolour')) changeHair?.(next.haircolour);
  if (HOST === 'web' && next.outfit !== parts.player.wanted) {      // against what's on its way, so the last thing chosen is what she ends up in
    if (!await parts.player.wearOutfit(YOU.outfitOf(next.outfit), fetchFile)) throw new Error('Something else was chosen first.');
    TRY.outfit = next.outfit; lightShadows().catch(console.error);
  }
  // A checklist step can change both. Keep the previous dye until the outfit commits.
  if (changes.includes('skin')) changeDye?.(next.skin);
  if (HOST === 'web' && (['brow', 'freckles', 'beautyMark'].some(k => changes.includes(k)) || changes.includes('skin') && !plainFace(next))) parts.player.applyFace(next, YOU.toneOf(next.skin), parts.asMade);
  if (changes.includes('hands')) parts.handClock = 0;
  game.rehearse(next, changes);
  if (HOST === 'web' && gameName === 'carry') { await carryingReady; if (next.carry === 'home') await cottageBuilt; if (!game.tryCarry(next.carry)) throw new Error('Wait for the garden to wake up, then tap Again.'); }
  else if (HOST === 'web' && gameName === 'lie') { if (!game.tryRest()) throw new Error('Wait for the garden to wake up, then tap Again.'); }
  else if (HOST === 'web' && gameName === 'brush') { if (!game.tryBrush()) throw new Error('Wait for the garden to wake up, then tap Again.'); brushSoon = true; }
  else if (HOST === 'web' && gameName && !game.tryGame(gameName)) throw new Error('Wait for the garden to wake up.');
  Object.assign(TRY, next);
  if (changes.includes('clock') || changes.includes('light')) setTheLight();
  return message;
}

function dressNote() {
  const you = parts.player, look = readLook(garden), same = !look || you.style === look.hair && (you.dressed || 'default') === look.outfit && you.skinKey === look.skin;
  return `${dressTest.starts === 1 ? 'One evening' : dressTest.starts + ' evenings'} started, ${(dressTest.took / 1000).toFixed(1)} s after I’m ready. ${same ? 'You’re in the look you chose.' : 'This isn’t the look you chose.'}`;
}
if (nookShot) {      // the address can ask to start turned (in degrees) or close
  const at = setInterval(() => { if (nook.phase === 'opening') return; clearInterval(at); nook.turn(nookShot.turn * Math.PI / 180); nook.look(nookShot.close); }, 50);
  dressing.enter('return');
}
else if (snapshot) {
  const style = document.createElement('style');
  style.textContent = '#game > :not(#scene, #cosmos, #stars, #vignette, #error) { display: none !important }';
  document.head.append(style);
  $('game').inert = true;
  testLens.set(snapshot.outfit ? 'Outfit' : 'Hair', snapshot.yaw);
  begin(garden);
} else if (speed) begin(garden).then(runSpeed).catch(err => {
  console.error(err);
  $('game').inert = false;
  const message = 'Speed test could not start. Reload to return.';
  $('loading-text').textContent = message;
  $('error').hidden = false;
  $('error').textContent = message;
});
else setUpTestRoom({
  live: {
    founder: { ready: founderReady, open: openFounder },
    runSpeed: startTest, runSwaps: HOST === 'web' ? swapTest : null,
    pilot: HOST === 'web' ? {
      sample:()=>({...R.stats(),...R.memory(),...R.stage.work(),worldTicks}),
      settings:()=>({build:BUILD_ID,ua:navigator.userAgent,viewport:[innerWidth,innerHeight,devicePixelRatio],reduced:reduced(),...Object.fromEntries(['closeGame','family','age','weather','clock','light','season'].map(k=>[k,TRY[k]]))}),
      start:route=>{TRY.pebble=route;return game.tryGame(TRY.closeGame);},
      join:()=>joinPlay(game.invite.offer()), send:()=>activity?activity.send():game.act('play:'+game.invite.phase),
      cancel:()=>{activity?.close();game.stopGame();}
    } : null,
    camera: testLens, speed: rate => R.playback(rate), apply: applyTrial,
    ready(drawer) { liveDrawer = drawer; testLens.bind($('scene')); },
  },
  listen: (key, mood, stage) => audio.listen(key, { mood, stage }),
  now: TRY, ownGarden: () => (TRY ? own : garden),
  note: () => dressTest?.starts ? dressNote() : (pretend.missed.length ? `No two charts in the game’s own rules give all of that together, so this one differs in its ${pretend.missed.map(k => LABEL[k]).join(' and ')}.` : ''),
  beforeLeaving: async () => { if (TRY || !garden || !started) return; writeSave(); await Promise.race([lastPush, new Promise(r => setTimeout(r, 3000))]); },
  enter: async room => {
    if (HOST === 'web' && dressTest) {
      const bar = dressingDrawer({ ...room, kind: TRY.dressing, nook, dressing, trouble: dressTest.trouble, facts: () => ({ opened: T.nookReady, ...R.memory(), draws: R.stats().drawCalls, errors: errors.length }) });
      if (TRY.dressing !== 'older' || garden.dressing) dressing.enter('return');
      try { await dressTest.begun; } catch (err) { leaveTestRoom(); throw err; } finally { bar.gone(); }
      return;
    }
    try { await begin(garden); } catch (err) { leaveTestRoom(); throw err; }   // the next opening is the founder's own garden
    // after the evening's own first hint has had its turn
    if (TRY.habit && ['hatchling', 'budling'].includes(TRY.age)) setTimeout(showHabit, 7000);
    if (['cottage', 'bed'].includes(TRY.place) && !['egg', 'waking'].includes(TRY.age)) { $('fade').classList.add('full'); await cottageBuilt; await enterCottage(); if (TRY.place === 'bed') rooms.act('room:bed'); }
    if (TRY.place === 'faraway') setTimeout(() => far?.open(), 600);
    // Wait for the first frame to set the light.
    if (TRY.place === 'you' && !['egg', 'waking'].includes(TRY.age)) pictured.then(() => { setTimeout(() => { if (!indoors && !far?.up && !speech.open) openCloser('player'); }, 600); });
    if (TRY.place === 'closer' && !['egg', 'waking'].includes(TRY.age)) setTimeout(openCloser, 600);   // once a frame has set the light
  },
});
