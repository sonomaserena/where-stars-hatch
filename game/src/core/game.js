import { together, follow, moments, pauseNearby, pauseHeld, makeTrial } from './together.js';
// The first evening at the dock: the game's rules, with no engine in them (D-014).
//
// The loop (design 3): set out from the cottage in late-afternoon light, follow the dock lantern over
// the rise, find the Angler on the bench, who shifts over to make room for the hatchling, hear about the
// frog as dusk falls, find him on the pink lily for the field journal, sit and watch the light go, and
// walk home for the night. A returning player is welcomed back and finds the world carried on.
//
// The game reads input and time, changes its state, and describes what to draw in `frame`. Anything the
// player should be told goes out as events (say, caption, discovery, hint, sound, save, end).
import { v, rotate, tangent, basisQuat, quatFromY, signedAngle, clamp, smooth, rng } from './math.js';
import { RADIUS, WALK_RATE, WALK_SPEED, JOG_SPEED, JOG_ON, JOG_OFF, PLACES, DOCK, HILL, ORCHARD, COTTAGE, MOON_GARDEN, COTTAGE_DOOR, DOORWAY, COTTAGE_FRAME, TREES, SPRUCE, NEST, WAYMARKS, dist, onWalkway, groundRise, rise, upright } from './world.js';
import { flowers, latestBed, sow } from './planting.js';
import { SPOTS, wayUp, besideYou, RAIL, SIZE } from './moonGarden.js';
import { createBirdsong } from './hill.js';
import { MOMENTS, strandsOf } from './nest.js';
import { createNestVisit, VIEW as NEST_VIEW, fromDoor } from './nestVisit.js';
import { createButton } from './songbird.js';
import { talkSide, talkPose } from './speech.js';
import { createGardener } from './gardener.js';
import { createJuniper, DARK, local as inOrchard } from './juniper.js';
import { LAP_BEATS, lapMoment, anglerDay, anglerClip, anglerFace, glance, heldMoment, scoot, ROOM, LIFT } from './angler.js';
import { createOpening, inherit } from './hatching.js';
import { buildEgg } from './egg.js';
import { createCarry, inArms, reachOf, GENTLE } from './carrying.js';
import { createBrushing, mannerOf } from './brushing.js';
import { createRest, lieBeside, PATCH } from './resting.js';
import { walker, walk, turnToward, toward, cameraPose, inTheWay, groundUnder } from './movement.js';
import { everyday } from './lens.js';
import { HOLD, STEADY, SEAT, hidden, clearTurn, holdPose, seated, seatPose } from './hold.js';
import { treesInTheWay, stepFades } from './foliage.js';
import { EVENING, skyAt, mixSky, MORNING, inWeather, frogTime, season as seasonOf } from './sky.js';
import { createOrchard } from './orchard.js';
import { TRIP, homeward } from './felt-frog.js';
import { ANGLER, GARDENER, JUNIPER, JOURNAL, FROG, HATCHLING, HINTS, EVENING_END, BIRDSONG, BOND, GROWTH, WEATHER, WAYMARK_LINES, CARRYING, RESTING, BRUSHING } from './content.js';
import { createWeather } from './weather.js';
import { stageOf, STAGE_SCALE, allPagesFound, grow, doorMarks, homeRoute, CUSHION, APPROACH, TUCK_SPOT, JAMB, measureSpot } from './growth.js';
import { gardenGames } from './garden-games.js';
import { quirksOf } from './quirks.js';
import { FEELS, feeling, admiration } from './feelings.js';
import { EARS } from './creatures.js';
import { hopArc, hopLift, HOP_TIME, REACH } from './hops.js';
import { traits, profileOf, COLOUR_NAME } from './traits.js';
const BIRDSONG_LOOK = BIRDSONG.hatchling, BIRDSONG_NEST = BIRDSONG.nest;
import { place } from './mesh.js';

const JETTY_LIFT = 0.19;               // the planks' top above the ground under them
const groundLift = n => (onWalkway(n) ? JETTY_LIFT : groundRise(n));
// the Bond Book's pace (D-032, revised): seconds together before the first page and between pages, seconds
// into an evening before a habit shows, and pages an evening
export const PACE = { first: 600, between: 1200, intoEvening: 150, perEvening: 1 };
export const OPENING_VIEW = { fromDoor: 0.55, playerFromDoor: 2.6, back: 3.3, side: 2.6, up: 2.4 };
const VIEWS = {
  wander: { distance: 4.2, pitch: 0.38, lift: 1.0 },
  closer: { distance: 2.3, pitch: 0.1, lift: 1.1 },
  look: { distance: 2.1, pitch: 0.42, lift: 0.7 },
  planet: { distance: RADIUS * 3.7, pitch: 1.05, lift: 0 },
};
const D = DOCK;
const at = (x, z) => D.at(x, z);
const surface = (n, h = 0) => v.mul(n, RADIUS + h);
const dockFwd = n => tangent(D.frame.f, n);              // toward the bench side
const facePond = n => v.mul(dockFwd(n), -1);
// a hatchling's favourite spot (traits.js SPOTS): where it settles, and what it looks at while it's there
export const FAVOURITE = {
  step: { n: COTTAGE.at(0.5, 4.42), view: COTTAGE.at(0.5, 9) },
  jetty: { n: at(0.95, -1.3), view: D.pond.centre, via: at(0.95, 0.8) },   // out along the planks, never across the water
  bench: { n: at(-0.3, 0.7), view: D.pond.centre },
  hilltop: { n: HILL.at(0.5, -0.55), view: HILL.at(0.5, -4) },
  chair: { n: HILL.at(HILL.chair[0] + 0.05, HILL.chair[1] - 0.42), view: HILL.at(HILL.chair[0], HILL.chair[1]) },
  orchard: { n: ORCHARD.at(-1.2, 0.85), view: ORCHARD.at(ORCHARD.trees[0][0], ORCHARD.trees[0][1]) },
};

export function createGame({ garden, canPlant = () => false, trialPlanting = "", trialPause = "", wallTime = Date.now, now = Date.now(), reducedMotion = false, seed = 7, season = seasonOf(new Date(now)), morning = false, start = null, button: heldButton = '', angler: heldAngler = '', gardener: heldGardener = '', juniper: heldJuniper = '', hour: openingHour = EVENING.start, frog: heldFrog = '', talk: heldTalk = '', marmalade: heldMarmalade = '', nest: heldNest = '', weather: heldWeather = 'dry', stroll }) {
  const rand = rng(seed + garden.visits);
  const events = [];
  // once it has grown, every line that calls it a hatchling calls it a budling (design 5)
  const grown = () => stageOf(garden.hatched) === 'budling';
  const budWord = t => t.replace(/\bhatchling\b/g, 'budling').replace(/\bHatchling\b/g, 'Budling');
  const emit = (type, data = {}) => events.push(grown() && typeof data.text === 'string' && !data.raw ? { type, ...data, text: budWord(data.text) } : { type, ...data });
  const returning = garden.visits > 0;
  garden.visits += 1;
  garden.lastVisitAt = new Date(now).toISOString();
  // the hatchling's genetic profile is fixed the night it hatches; one from before profiles gets its own now (D-030)
  if (garden.hatched && garden.charts?.a && garden.charts?.b && !garden.hatched.profile) garden.hatched.profile = { ...profileOf(traits(garden.charts)), family: garden.hatched.family };
  // and so are its quirks (D-032); one from before quirks gets its own now
  if (garden.hatched && garden.charts?.a && garden.charts?.b && !garden.hatched.quirks) garden.hatched.quirks = quirksOf(garden.charts);
  garden.bond ||= { pages: {} };
  // tucked in last time: it grew in its sleep, and wakes on its cushion this visit (design 5)
  const G0 = garden.hatched?.growth;
  const wakesBigger = !!(garden.hatched && G0?.tucked && !G0.woke);
  if (wakesBigger) grow(garden.hatched, new Date(now).toISOString());
  emit('save');

  // ---------- state ----------
  // the evening starts a few steps down the path from the door, facing the way to the dock
  const doorStep = v.norm(v.add(COTTAGE_DOOR, v.mul(COTTAGE_FRAME.f, 2.0 / RADIUS)));
  // the test room can start a visit up the hill instead, a few steps in front of Mrs. Birdsong
  // or on the path to the dock, just before the Angler sees you coming
  function arrival(start) {
    const uphill = start === 'hill' || start === 'nest', begins = start === 'nest' ? NEST.at(-1.2, 4.7) : uphill ? HILL.at(1.7, -1.6) : start === 'dock' ? at(-3.7, 0.9) : start === 'spruce' ? SPRUCE.stand : start === 'doorstep' ? COTTAGE.at(0.35, 9.2) : start === 'orchard' ? ORCHARD.at(0.9, -1.0) : start === 'moongarden' ? MOON_GARDEN.at(-2.75 * MOON_GARDEN.scale, -0.7 * MOON_GARDEN.scale) : doorStep, faces = start === 'nest' ? NEST.n : uphill ? HILL.at(HILL.chair[0], HILL.chair[1]) : start === 'dock' ? at(0, -0.9) : start === 'spruce' ? SPRUCE.n : start === 'doorstep' ? COTTAGE.n : start === 'moongarden' ? MOON_GARDEN.n : start === 'orchard' ? ORCHARD.at(-1, -0.7) : PLACES.dock;
    const walkerHere = walker(begins, tangent(v.sub(faces, begins), begins));
    const beside = v.norm(v.add(begins, v.mul(uphill ? HILL.frame.r : COTTAGE_FRAME.r, uphill ? -0.09 : 0.13)));
    const heading = rotate(walkerHere.f, walkerHere.n, ['nest', 'doorstep', 'moongarden'].includes(start) ? -0.1 : uphill ? 0.34 : -0.38);
    return { uphill, walkerHere, beside, heading };
  }
  const { uphill, walkerHere, beside: nearby, heading } = arrival(start);
  const player = { w: walkerHere, speed: 0, gait: 'Walk',
    mode: 'free', clip: 'Idle', rate: 1, loop: true, lift: 0, auto: null, seatT: 0, from: null, to: null };
  let outing = null, claimed = false, sequence;
  // its own moments nearby (2.20 B): the Test room's comparison, its idle clock's pause, and what's left of a pose when something else takes over
  let trial = garden.pretend ? makeTrial(trialPause) : null, idleHeld = 0, nose = 0, laid = 0, lying = false, hurryUntil = 0, trialHeld = false;
  let rest = null, lastRest = { f: null }, neck = 0;      // the two of you lying in the grass (resting.js), and how far your hair lifts your head off it
  let carry = null, moves = null, lullRate = 1;      // what's in your arms (carrying.js), how each animal is carried once those files are here, and how soon it nods off in the Test room
  let gazed = null;      // the way you were facing, while you look at the camera (Photo mode's Look here)
  const hatch = { w: walker(nearby, player.w.f), mode: 'follow', lift: 0, hop: 0, hopT: 0,
    jump: null, squish: 0, lie: 0, lieTo: 0, still: false, q: null, pose: { pitch: 0, roll: 0, ears: 0, tall: 0 }, poseTo: { pitch: 0, roll: 0, ears: 0, tall: 0 }, eyes: 1, eyesClosedUntil: 0, ear: [0, 0], earT: [0, 0], look: 0, stretch: returning ? 1.6 : 0, speed: 0 };
  const angler = { seat: [...D.seats.anglerStart], shift: null, madeRoom: false, bob: 0, tip: 0, idleTalk: 0, lap: 0, room: null, lift: null, heed: 0, talk: 0, toldUntil: -1 };
  const makeGardener = () => createGardener({ season, held: heldGardener, reduced: reducedMotion });
  let gardener = makeGardener(); let gardenerTold = -1, askedGardener = false;
  const frog = { visible: false, croakT: 0, nextCroak: 2, puff: 0, ripples: [], heardThisVisit: false, sangAt: -9, away: -1, hopIn: heldFrog === 'hop' ? 1.5 : 12, asked: false }, hopRand = rng(seed + garden.visits + 31);
  const sing = () => { frog.puff = 1; frog.sangAt = visit.time; frog.ripples.push(0); };
  // the camera starts a little to one side, so the path and the lantern show past the player
  const cam = { heading, ...VIEWS.wander, view: 'wander', override: null, blend: 0, lastPose: null, near: 0, aside: 0, shift: null };
  const visit = { time: 0, hour: openingHour, metAngler: false, heardFrog: false, hintAt: 0, nearDockSince: -1, ambientShown: returning,
    frogFoundThisVisit: false, satTogether: false, sitTime: 0, ended: false, talkCount: 0,
    scene: null, snagSeen: false, sawKnee: false, offers: null, personalDone: false, asked: [],
    morning: morning && wakesBigger ? 1 : 0, sleepyAt: null, blanket: 0, measured: false };

  // the opening (D-021): a garden with its two charts and no hatchling yet begins with the egg. The egg
  // lands on the path a few steps ahead, toward the dock, and the player stands watching it.
  let opening = null, egg = null, kin = null;
  if (garden.charts && !garden.hatched) {
    kin = inherit(garden.charts);
    egg = buildEgg(kin.colours);
    // on the path just in front of the cottage steps, where nothing grows (founder test: beside the path it
    // landed in a bush). The player turns round to it, so the camera stands down the open path with the
    // lit door and windows behind the egg.
    const spot = v.norm(v.add(COTTAGE_DOOR, v.mul(COTTAGE_FRAME.f, OPENING_VIEW.fromDoor / RADIUS)));
    player.w.n = v.norm(v.add(COTTAGE_DOOR, v.mul(COTTAGE_FRAME.f, OPENING_VIEW.playerFromDoor / RADIUS)));
    opening = createOpening({ spot, facing: v.sub(player.w.n, spot), eggHeight: egg.height, seamToward: egg.seamToward, emit, reducedMotion });
    player.w.f = tangent(v.sub(spot, player.w.n), player.w.n);
    cam.heading = player.w.f; cam.openF = player.w.f;
    hatch.mode = 'unhatched'; hatch.w.n = spot; hatch.w.f = tangent(v.sub(player.w.n, spot), spot); hatch.stretch = 0; hatch.asleep = false;
    visit.opening = true;
  }

  // later evenings: the Angler is busy with a snag on even visits, and in a receptive pause otherwise
  const needsWelcome = () => !garden.angler.met || (!returning && !visit.heardFrog && !garden.journal.pondFrog);
  function schedule(unseen) {
    const day = anglerDay(visit, season);
    if (unseen) angler.gone = day === 'packed' && !needsWelcome() && !heldAngler;
    angler.fishing = !angler.gone && season !== 'winter' && (day === 'fish' || !!heldAngler && !(heldAngler in LAP_BEATS));
    angler.activity = angler.gone ? 'away' : !angler.fishing ? 'pause' : !returning ? 'cast'
      : garden.visits % 2 === 0 && angler.snagT <= 16 ? 'snag' : 'pause';
    if (!angler.fishing) angler.lift = null;
  }
  angler.snagT = 0; schedule(true); angler.snagSaid = false; angler.pauseT = 0;

  // what the hatchling was doing when you came back: one scene in turn, staged before the first frame
  if (returning && !opening && wakesBigger) {
    // asleep on its cushion by the door, bigger; you stand on the path a little way off, facing it
    visit.scene = 'cushion';
    hatch.w = walker(CUSHION.n, CUSHION.out); hatch.lift = CUSHION.top; hatch.asleep = true; hatch.stretch = 0; hatch.mode = 'waiting';
    player.w = walker(v.norm(v.add(TUCK_SPOT, v.mul(v.sub(TUCK_SPOT, CUSHION.n), 0.55))), v.sub(CUSHION.n, TUCK_SPOT));
    cam.heading = rotate(toward(player.w, CUSHION.n), player.w.n, 0.5); cam.override = 'cushion';
    emit('caption', { text: visit.morning ? GROWTH.morning : GROWTH.nextVisit(garden.hatched.name), delay: visit.morning ? 1.4 : 0.6, raw: true });
  } else if (returning && !opening && !uphill && start !== 'spruce') {
    const sc = HATCHLING.returns[(garden.hatchling.returnCursor || 0) % HATCHLING.returns.length];
    garden.hatchling.returnCursor = (garden.hatchling.returnCursor || 0) + 1;
    visit.scene = sc.id;
    hatch.stretch = 0; hatch.mode = 'waiting';
    if (sc.id === 'doorstep') {
      // curled up beside the step, off to one side, so the player doesn't stand between it and the camera
      // (a grown bunny lies a little further off: her ears spread wide, and would lie through the stones of the path)
      const aside = (typeof HOST === 'undefined' || HOST === 'web') && grown() && garden.hatched.family === 'bunny' ? -1.28 : -0.45;
      hatch.w = walker(v.norm(v.add(COTTAGE_DOOR, v.add(v.mul(COTTAGE_FRAME.f, 0.75 / RADIUS), v.mul(COTTAGE_FRAME.r, aside / RADIUS)))), v.mul(COTTAGE_FRAME.f, -1));
      hatch.asleep = true;
      // turn round to face the door, so the sleeper is in view
      player.w.f = tangent(v.sub(COTTAGE_DOOR, player.w.n), player.w.n);
      cam.heading = rotate(player.w.f, player.w.n, -0.45);
    } else if (sc.id === 'bench') {
      const seat = at(D.seats.hatchling[0], D.seats.hatchling[1]);
      hatch.w = walker(seat, facePond(seat)); hatch.lift = D.bench.seatHeight + 0.01; hatch.firstHop = true;
      angler.madeRoom = true; angler.seat = [...D.seats.anglerEnd];
    } else {
      const spot = at(-2.3, -0.4);
      hatch.w = walker(spot, tangent(v.sub(at(D.lily[0], D.lily[1]), spot), spot));
    }
    emit('caption', { text: sc.text, delay: 0.6 });
  }
  if (garden.hatched?.growth?.sleepy && !garden.hatched.growth.tucked && stageOf(garden.hatched) === 'hatchling') visit.sleepyAt = 12;
  // Mrs. Birdsong's evening on the hill (hill.js); the game's clock is tonight's real date for her telescope
  const makeWeather = () => createWeather({ date: new Date(now), visits: heldNest ? 0 : garden.visits, held: heldNest ? '' : heldWeather });
  let weather = makeWeather();
  // at home is the Test room's word for now; every ordinary evening she's out, and the house is dark (nest.js)
  const birdsong = createBirdsong({ garden, visit, emit, rand, stroll, hold: heldTalk, home: MOMENTS[heldNest]?.home ? heldNest : weather.wet ? 'reading' : '', inviting: heldNest === 'invite', askable: () => !growthPending() && visit.sleepyAt == null && (!garden.hatched || COMES.includes(hatch.mode)), now: () => now + visit.time * 1000 });
  // Button, who rides on her hat and does as he pleases (songbird.js)
  const makeButton = () => createButton({ garden, visit, emit, rand, season, birdsong, reducedMotion, hold: heldButton });
  let button = makeButton();
  // the orchard on the path home, in the real season (D-023)
  const orchard = createOrchard({ garden, visit, emit, rand, season });
  // Juniper, who looks after it by day (juniper.js). An apple that gets away from them is an ordinary windfall, and yours if you want it
  const makeJuniper = (hour = visit.hour) => createJuniper({ season, held: heldJuniper, reduced: reducedMotion, wet: weather.falling, late: hour >= DARK, drop: (n, dir) => orchard.letGo(n, dir) });
  let juniper = makeJuniper(openingHour); let juniperTold = -1, askedJuniper = false;
  let hill = { close: false, idleNearChair: false }, knitIdle = 0, favIdle = 0, favNext = 20, favSaid = false;
  // quirks: getting to know it takes a while (founder, December 9, 2026: two pages an evening was too fast,
  // and the Bond Book is what leads to the Budling). One page an evening at most, never the evening it
  // hatched, only once you've been out together a while that evening, and only after enough time in its
  // company since the last page, counted across evenings (PACE, in seconds). A habit you walk away from
  // comes back later that evening. The founder's menu can ask for one now, for testing (quirkTest).
  let quirkNext = 20, quirkIdle = 0, quirkTest = false;
  visit.pagesFound = 0;

  // ---------- hints: each one once per garden, one at a time ----------
  function hint(id, delay = 0) {
    if (garden.hints.includes(id)) return;
    garden.hints.push(id);
    emit('hint', { id, text: HINTS[id], delay });
    emit('save');
  }
  if (!returning && !opening) { hint('start', 1.2); }
  // the diary line waits until the return scene has been seen (for the sleeper, until it wakes)
  function diary(delay) {
    const list = grown() ? [...GROWTH.diary, ...HATCHLING.diary] : HATCHLING.diary;
    const i = garden.hatchling.diaryCursor % list.length;
    garden.hatchling.diaryCursor++;
    emit('diary', { text: list[i], delay, raw: true });
    emit('save');
  }
  if (returning && !opening && visit.scene !== 'doorstep' && visit.scene !== 'cushion') diary(5);

  // ---------- helpers ----------
  const seatPoint = s => at(s[0], s[1]);
  const anglerHead = () => surface(seatPoint(angler.seat), 1.05);
  const benchFront = () => at(D.seats.player[0] + 0.1, D.seats.player[1] - 0.28);
  const near = (p, r) => dist(player.w.n, p) < r;
  // the two you can talk to, as the camera needs them: where they are, which way they face, how high their eyes are
  const speaker = who => (who === 'angler' ? { n: seatPoint(angler.seat), f: facePond(seatPoint(angler.seat)), eye: 0.98, turns: 1 } : who === 'gardener' ? { n: gardener.at().n, f: gardener.at().f, eye: gardener.eye, turns: 1 } : who === 'juniper' ? { n: juniper.at().n, f: juniper.at().f, eye: juniper.eye, turns: 1 } : { n: birdsong.bird.n, f: birdsong.bird.f, eye: birdsong.bird.clip === 'Sit' ? 1.0 : 1.3, turns: 0.6 });

  function say(who, text, opts = {}) {
    if (opts.voice === 'angler') { angler.talk = Math.min(3.5, text.length * 0.045); angler.heed = 2.5 + text.length * 0.06; angler.toldUntil = visit.time + (opts.choices?.length ? 25 : 4.2 + text.length * 0.045); angler.beats = opts.beats; }
    if (opts.voice === 'gardener') { gardener.say(text, opts.face); gardenerTold = visit.time + (opts.choices?.length ? 25 : 4.2 + text.length * 0.045); }
    if (opts.voice === 'juniper') { juniper.say(text, opts.face); juniperTold = visit.time + (opts.choices?.length ? 25 : 4.2 + text.length * 0.045); }
    emit('say', { who, text, choices: opts.choices || [], voice: opts.voice }); }
  function caption(text) { emit('caption', { text }); }
  // The speech card (D-089): the app says who is on it, as each page turns, and when it has gone. Until then nobody walks,
  // the camera holds on to whoever is talking, and they look at you.
  let onCard = null;
  function speak({ who, page = 0, beat = 0, letters = 0, asking = false }) {
    if (!onCard) { cam.view = 'wander'; player.auto = null; }
    onCard = who;
    if (who === 'birdsong') birdsong.turnPage({ page, beat, letters, asking });
    else if (who === 'angler') { angler.away = !asking && angler.beats?.[beat] === 'away'; if (page && !asking) angler.talk = Math.min(3.5, letters * 0.045); }
    else if (who === 'gardener' && page && !asking) gardener.S.talk = Math.min(3.5, letters * 0.045);
    else if (who === 'juniper' && page && !asking) juniper.S.talk = Math.min(3.5, letters * 0.045);
  }
  function spoken() { onCard = null; birdsong.hush(); angler.toldUntil = -1; gardenerTold = juniperTold = -1; }
  const teller = () => onCard || (birdsong.talking() ? 'birdsong' : visit.time < angler.toldUntil ? 'angler' : visit.time < gardenerTold ? 'gardener' : visit.time < juniperTold ? 'juniper' : null);
  // a hatchling line in the words for this one's body: an axolotl has frills, not ears (D-024)
  const ownEars = text => EARS[garden.hatched?.family] === 'frills' ? text.replace(/\bears\b/g, 'frills').replace(/\bear\b/g, 'frill') : text;

  function setPlayerClip(name, rate = 1, loop = true) { player.clip = name; player.rate = rate; player.loop = loop; }
  const games = typeof HOST === 'undefined' || HOST === 'web' ?
    gardenGames({h:hatch,p:player,cam,visit,caption,groundLift,reduced:reducedMotion,family:()=>garden.hatched.family,grown}) : null;
  // his own hop and pounce, in their own seconds (SPRING and LEAPS in budling-fox-pose.js, which only the hosted game carries; budling-fox.test.js holds them together)
  const SPRING = { up: 0.72, down: 1.24 }, LEAPS = { up: 2.20, down: 2.52 }, CROUCH = 0.30, GATHERED = LEAPS.up - 0.35;
  /** Straight up from the lawn itself, whichever way it slopes there. The steps don't count */
  const lawnUp = n => { const a = tangent(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n), b = v.cross(n, a), at = (d, k) => { const q = v.norm(v.add(n, v.mul(d, k / RADIUS))); return surface(q, rise(q)); }; return v.norm(v.cross(v.sub(at(a, 0.3), at(a, -0.3)), v.sub(at(b, 0.3), at(b, -0.3)))); };
  const BOUND = { up: 0.34, down: 0.84 }, lop = () => (typeof HOST === 'undefined' || HOST === 'web') && grown() && garden.hatched?.family === 'bunny', leap = () => lop() ? BOUND : SPRING;   // and hers (SPRING in budling-bunny-pose.js)
  const hopAt = (t, from, long, { up, down } = leap()) => (t < from ? up + t - from : t < from + long ? up + (t - from) / long * (down - up) : down + t - from - long);
  const springs = () => (typeof HOST === 'undefined' || HOST === 'web') && grown() && ['fox', 'bunny'].includes(garden.hatched?.family);   // grown, the fox and the bunny gather themselves before they leave the ground, and land on their own four paws
  const plays = () => !!garden.hatched;   // every family goes on playing once it's grown (2.12)
  function wave() { if (player.mode === 'free') { setPlayerClip('Greeting', 1, false); player.waveUntil = visit.time + 1.9; } }
  /** Sat down. Only "Stand up" gets you off a bench (D-106), so a tap that would mean walking somewhere does nothing. */
  const settled = () => player.mode === 'sitting';
  function walkTo(point, then, arrive = 0.35) { player.auto = { point, then, arrive }; if (player.mode === 'sitting') standUp(); }

  // ---------- the Moon Garden's bench ----------
  // The same as sitting at the dock, except that the seat is up inside the stones. So you step over them beside the bench, and come down the same way.
  // perch: { side, way, k }, k being how far up you are, 0 to 1, or null anywhere else
  const M = MOON_GARDEN, snowy = season === 'winter', inGarden = (p, face = [-1, 0]) => M.spot({ at: p, face });
  const benchEnd = side => inGarden(wayUp(side)[0]).n, nearEnd = () => (dist(player.w.n, benchEnd(1)) < dist(player.w.n, benchEnd(-1)) ? 1 : -1);
  const littleOne = side => { const b = besideYou(side, snowy); return { from: inGarden(b.from).n, seat: inGarden(b.seat, b.face) }; };
  const lifted = s => v.len(s.pos) - RADIUS;
  // Approach on the grass, following the outside of the wall. Joystick
  // input can cancel the walk. The seed goes in only on the first pat.
  let planting = null, plantingView, bed = latestBed(garden.seeds), row, refreshAt = 0;
  const flowerTime = () => trialPlanting ? now + Math.round(visit.time * 1000) : wallTime();
  function flowerBed() {
    const time = flowerTime();
    if (!row || time >= refreshAt) {
      row = flowers(garden, bed, time, trialPlanting);
      refreshAt = time + (trialPlanting ? 500 : 30000);
    }
    return row;
  }
  function requestSeed(wanted) {
    if (!canPlant() || player.mode !== 'free' || player.auto || !near(M.n, 5)) return;
    if (orchard.held) return caption('Put the apple down first.');
    const used = new Set(garden.seeds.slice(12 * Math.floor(garden.seeds.length / 12)).map(s => s.plot));
    const [x,z] = M.local(player.w.n), angle = Math.atan2(z,x);
    const arc = i => Math.atan2(Math.sin(i * Math.PI / 6 - angle), Math.cos(i * Math.PI / 6 - angle));
    const choices = SPOTS.plots.map((_, i) => i).filter(i => !used.has(i));
    const clear = i => dist(M.spot(SPOTS.kneel[i]).n, gardener.at().n) > 0.72;
    const available = choices.filter(clear);
    const i = choices.includes(wanted) ? wanted : (available.length ? available : choices).sort((a,b) => Math.abs(arc(a)) - Math.abs(arc(b)))[0];
    const delta = arc(i), steps = Math.ceil(Math.abs(delta) / 0.42);
    const stand = M.spot(SPOTS.kneel[i]);
    walkTo(stand.n, 'plant:' + i, clear(i) ? 0.24 : 0.8);
    player.auto.way = Array.from({ length: steps > 1 ? steps + 1 : 0 }, (_, j) => {
      const a = angle + delta * j / steps;
      return M.at(3.34 * Math.cos(a), 3.34 * Math.sin(a));
    });
  }
  function kneel(i) {
    if (!canPlant()) return;
    const [x,,z] = SPOTS.kneel[i].at;
    // The bench covers the first plot's rim. Approach its open end.
    const a = i === 0 ? 0.43 : Math.atan2(z,x);
    const end = inGarden([1.92*Math.cos(a), 0.30, 1.92*Math.sin(a)]).pos;
    const up = M.frame.u, forward = tangent(v.sub(M.spot(SPOTS.plots[i]).pos, end), up);
    const side = v.cross(forward, up), target = v.add(end, v.add(v.mul(up, 0.58), v.mul(forward, 0.27)));
    plantingView = { pos: v.add(target, v.add(v.mul(side, i === 11 ? -3 : 3), v.add(v.mul(up, 1.45), v.mul(forward, 0.6)))), target, up };
    planting = { i, t: 0, from: surface(player.w.n, player.lift), end, forward, k: 0 };
    player.mode = 'planting'; player.speed = 0; cam.override = 'plant'; player.waveUntil = 0;
  }
  function stepSeed(dt) {
    const p = planting, t = p.t += dt;
    const down = t < 1.5, rise = t >= 3.9;
    p.k = smooth(clamp(Math.min(t, 5.4 - t) / 0.65, 0, 1));
    const pos = v.lerp(p.from, p.end, p.k);
    player.w.n = v.norm(pos); player.lift = v.len(pos) - RADIUS;
    turnToward(player.w, tangent(p.forward, player.w.n), dt * 10);
    setPlayerClip(down || rise ? 'KneelDown' : 'Plant', 0, false);
    p.phase = clamp(down ? t / 1.5 : rise ? (5.4 - t) / 1.5 : (t - 1.5) / 2.4, 0, 1);
    if (t >= 2.1 && !p.planted) {
      p.planted = true;
      garden.seeds.push(sow(p.i, flowerTime()));
      bed = latestBed(garden.seeds); row = null;
      emit('save'); emit('sound', { name: 'tap' });
      caption(flowerBed().labels[p.i] + (bed && garden.seeds.length % 12 === 1 ? '. Tap the centre stone for earlier flowers.' : ''));
    }
    if (t >= 5.4) {
      planting = null; player.mode = 'free'; cam.override = null; setPlayerClip('Idle');
    }
  }
  function sitInGarden() { if (player.mode === 'sitting' && player.perch) return; const side = nearEnd(); walkTo(benchEnd(side), 'gardenseat', 0.2); }
  function climbUp() {
    const side = nearEnd(), way = wayUp(side, snowy).map(p => inGarden(p).pos); way[0] = surface(player.w.n, player.lift);
    player.mode = 'sitting'; player.speed = 0; player.perch = { side, way, k: 0, first: player.w.n }; cam.override = 'garden'; seat = seated(); letGo(); emit('sound', { name: 'tap' });
  }
  function stepPerch(dt) {
    const p = player.perch, up = player.mode === 'sitting'; p.k = clamp(p.k + (up ? dt : -dt) / (reducedMotion ? 0.3 : 1.7), 0, 1);
    const at = p.k * (p.way.length - 1), i = Math.min(p.way.length - 2, Math.floor(at)), t = smooth(at - i) * 0.35 + (at - i) * 0.65, pos = v.lerp(p.way[i], p.way[i + 1], t), was = player.w.n, last = i === p.way.length - 2;
    player.w.n = v.norm(pos); player.lift = v.len(pos) - RADIUS + (last ? 0 : Math.sin(Math.PI * t) * 0.05);
    const ahead = v.sub(player.w.n, was); player.w.f = tangent(player.w.f, player.w.n);
    if (last) turnToward(player.w, tangent(v.mul(M.frame.r, -1), player.w.n), dt * 9); else if (v.len(ahead) > 1e-6) turnToward(player.w, tangent(ahead, player.w.n), dt * 9);
    if (last && up) setPlayerClip('Sit', 1, false); else setPlayerClip('Walk', WALK_RATE * 0.8);
    if (!up && p.k <= 0) { player.mode = 'free'; player.perch = null; setPlayerClip('Idle'); }
  }
  /** Which way is up for somebody on it. The bench is square to the bed, not to the round planet. */
  const benchUp = (n, k) => { const u = upright(n); return k > 0 ? v.norm(v.lerp(u, M.frame.u, k)) : u; };

  // ---------- asked into the Nest (nestVisit.js) ----------
  const nestVisit = createNestVisit({ player, hatch, birdsong, emit, clip: (...a) => setPlayerClip(...a), name: () => garden.hatched.name });
  function goToNest() {
    if (player.mode !== 'free' || !birdsong.mayAsk() || !near(birdsong.bird.n, 4)) return;
    if (hatch.mode === 'quirk') endQuirk(false);
    letGo(); slide(); cam.view = 'wander'; cam.override = 'nest'; greetT = 0; birdsong.hush();
    nestVisit.start(!!garden.hatched && COMES.includes(hatch.mode) && dist(hatch.w.n, player.w.n) < 8);
  }
  function stepNest(dt, moving) {
    if (!nestVisit.update(dt, reducedMotion, moving)) return;
    cam.override = null; cam.heading = tangent(v.sub(NEST_VIEW.target, NEST_VIEW.pos), player.w.n); quirkNext = Math.max(quirkNext, visit.time + 20); emit('save');      // still looking the way the picture was
  }

  // ---------- the Angler ----------
  function makeRoom() {
    if (angler.madeRoom) return;
    angler.madeRoom = true;
    angler.shift = { from: [...angler.seat], to: [...D.seats.anglerEnd] }; angler.room = 0;
    caption(ANGLER.makeRoom);
    emit('sound', { name: 'shuffle' });
  }
  function talk() {
    if (angler.gone) return;
    turnToward(player.w, toward(player.w, seatPoint(angler.seat)), Math.PI);
    visit.talkCount++;
    const a = garden.angler;
    if (!visit.metAngler) wave();
    if (frog.visible && !visit.heardFrog) {
      const before = a.heardFrog;
      visit.heardFrog = true; a.heardFrog = true; a.met = true; visit.metAngler = true;
      say(ANGLER.name, before ? ANGLER.frogAgain : ANGLER.frog, { voice: 'angler', choices: [{ id: 'look', label: ANGLER.lookAction }, { id: 'later', label: 'Not now' }] });
    } else if (!visit.metAngler) {
      visit.metAngler = true;
      // the first evening the Angler sees it grown (design 5)
      if (a.met && grown() && !a.heard.budling) { a.heard.budling = garden.visits; caption(ANGLER.budling.aside); say(ANGLER.name, ANGLER.budling.text, { voice: 'angler', choices: personalChoices() }); }
      else say(ANGLER.name, a.met ? ANGLER.welcomeFamiliar : ANGLER.welcomeFirst, { voice: 'angler', choices: personalChoices() });
      a.met = true;
    } else if (angler.activity === 'snag' && !angler.snagSaid) {
      angler.snagSaid = true; angler.snagT = Math.max(angler.snagT, 11);
      say(ANGLER.name, ANGLER.snag.line, { voice: 'angler' });
    } else if (a.heard.tuneEnd && a.heard.tuneEnd < garden.visits && !a.heard.breathe) {
      a.heard.breathe = garden.visits;
      say(ANGLER.name, ANGLER.breathe, { voice: 'angler', choices: personalChoices() });
    } else {
      // ordinary lines in turn, never the same one twice running
      let i = a.lineCursor % ANGLER.ordinary.length;
      while (i === a.lastLine || (!angler.fishing && ANGLER.ordinary[i].aside)) i = (i + 1) % ANGLER.ordinary.length;
      a.lineCursor = i + 1; a.lastLine = i;
      const line = ANGLER.ordinary[i];
      if (line.aside) caption(line.aside);
      say(ANGLER.name, line.text, { voice: 'angler', choices: personalChoices() });
    }
    makeRoom();
    emit('save');
  }

  // Conversational Curiosity (Volume I, E and H): on later evenings, once the line is free, one personal
  // question can sit beneath an ordinary line; two only when both fit. The offer is settled the first time
  // it is shown, so tapping again never swaps it for another, and "Just sitting" uses nothing up.
  function personalChoices() {
    if (!returning || angler.activity !== 'pause' || visit.personalDone) return undefined;
    if (!visit.offers) {
      const h = garden.angler.heard, list = [];
      if (h.tune && h.tune < garden.visits && !h.tuneEnd) list.push('tuneEnd');
      else if (visit.sawKnee && !h.tune) list.push('tune');
      if (!h.hat) list.push('hat'); else if (h.hat < garden.visits && !h.sameHat) list.push('sameHat');
      visit.offers = list.slice(0, 2);
    }
    if (!visit.offers.length) return undefined;
    return [...visit.offers.map(t => ({ id: 'ask:' + t, label: ANGLER.topics[t].ask })), { id: 'later', label: ANGLER.notNow }];
  }
  function answer(t) {
    const T = ANGLER.topics[t];
    if (angler.gone || !T || visit.personalDone || !visit.offers?.includes(t)) return;
    visit.personalDone = true; visit.asked.push(t);
    garden.angler.heard[t] = garden.visits;
    say(ANGLER.name, T.answer, { voice: 'angler', beats: T.beats });
    if (T.after && (t !== 'tune' || angler.fishing)) emit('caption', { text: T.after, delay: 2.2 });
    emit('save');
  }

  // ---------- the Gardener ----------
  const byGardener = r => near(gardener.at().n, r);
  function talkGardener() {
    turnToward(player.w, toward(player.w, gardener.at().n), Math.PI);
    if (!gardener.free) { caption(GARDENER.busy); return; }
    const a = garden.gardener, L = GARDENER.ordinary.filter(l => (!l.season || l.season === season) && (!l.when || l.when === (gardener.low() ? 'low' : gardener.sat() ? 'sat' : 'up')));
    let line;
    if (!visit.metGardener) { line = a.met ? GARDENER.welcomeFamiliar : GARDENER.welcomeFirst; wave(); }
    else { let i = a.lineCursor % L.length; if (L[i].text === a.lastText) i = (i + 1) % L.length; a.lineCursor = i + 1; a.lastText = L[i].text; line = L[i]; }
    visit.metGardener = a.met = a.named = true;
    say(GARDENER.name, line.text, { voice: 'gardener', face: line.face, choices: gardenerChoices() }); emit('save');
  }
  // one question an evening, and only once you've already met (Volume II, 1E)
  const gardenerTopic = () => { const h = garden.gardener.heard, told = k => h[k] != null && h[k] < garden.visits; return GARDENER.order.find(k => h[k] == null && (!GARDENER.topics[k].after || told(GARDENER.topics[k].after))); };
  function gardenerChoices() { const k = !askedGardener && visit.greetedGardener && gardenerTopic(); visit.greetedGardener = true; return k ? [{ id: 'gardener:' + k, label: GARDENER.topics[k].ask }, { id: 'later', label: GARDENER.notNow }] : undefined; }
  function answerGardener(k) {
    const T = GARDENER.topics[k]; if (!T || askedGardener) return; askedGardener = true; garden.gardener.heard[k] = garden.visits;
    say(GARDENER.name, T.answer, { voice: 'gardener', face: T.face }); emit('save');
  }
  function stepGardener(dt) {
    const [x, z] = M.local(player.w.n), came = gardener.update(dt, { you: dist(player.w.n, M.n) < 9 ? [x, z] : null, told: teller() === 'gardener' }).arrived;
    if (came && !garden.gardener.named && player.mode === 'free' && !onCard) { garden.gardener.named = true; caption(gardener.low() ? GARDENER.looksUp : GARDENER.looksRound); emit('save'); }
    keepOff(gardener.at().n);
  }
  // nobody walks through anybody
  function keepOff(n) { for (const [w, room] of [[player.w, player.mode === 'free' ? 0.62 : 0], [hatch.w, hatch.mode === 'follow' ? 0.5 : 0]]) { const d = dist(w.n, n); if (d < room && d > 1e-4) w.n = v.norm(v.add(n, v.mul(tangent(v.sub(w.n, n), n), room / RADIUS))); } }

  // ---------- Juniper ----------
  const byJuniper = r => !juniper.gone && near(juniper.at().n, r);
  function talkJuniper() {
    turnToward(player.w, toward(player.w, juniper.at().n), Math.PI);
    if (!juniper.free) { caption(JUNIPER.busy); return; }
    const a = garden.juniper, now = weather.falling ? 'wet' : juniper.S.clip === 'Basket' ? 'basket' : '', told = k => a.heard[k] != null && a.heard[k] < garden.visits;
    const L = JUNIPER.ordinary.filter(l => (!l.season || l.season === season) && (!l.when || l.when === now) && (!l.after || told(l.after)));
    let line;
    if (!visit.metJuniper) { line = !a.met ? JUNIPER.welcomeFirst : a.thought == null ? JUNIPER.welcomeFamiliar : JUNIPER.welcomeAgain; wave(); }
    else { let i = a.lineCursor % L.length; if (L[i].text === a.lastText) i = (i + 1) % L.length; a.lineCursor = i + 1; a.lastText = L[i].text; line = L[i]; }
    const choices = juniperChoices(); if (line.thought) a.thought = garden.visits;
    visit.metJuniper = a.met = a.named = true;
    say(JUNIPER.name, line.text, { voice: 'juniper', face: line.face, choices }); emit('save');
  }
  // one question an evening, once you've said hello. Anything you never saw or heard isn't offered (Volume II, 4E)
  const juniperTopic = () => { const a = garden.juniper; return JUNIPER.order.find(k => a.heard[k] == null && (!JUNIPER.topics[k].needs || (JUNIPER.topics[k].needs === 'thought' ? a.thought != null : a[JUNIPER.topics[k].needs]))); };
  function juniperChoices() { const k = !askedJuniper && visit.greetedJuniper && garden.juniper.met && juniperTopic(); visit.greetedJuniper = true; return k ? [{ id: 'juniper:' + k, label: JUNIPER.topics[k].ask }, { id: 'later', label: JUNIPER.notNow }] : undefined; }
  function answerJuniper(k) {
    const T = JUNIPER.topics[k]; if (!T || askedJuniper) return; askedJuniper = true; garden.juniper.heard[k] = garden.visits;
    say(JUNIPER.name, T.answer, { voice: 'juniper', face: T.face }); emit('save');
  }
  function stepJuniper(dt) {
    const far = dist(player.w.n, juniper.at().n), J = juniper.S;
    const came = juniper.update(dt, { you: far < 9 ? inOrchard(player.w.n) : null, told: teller() === 'juniper', hour: visit.morning > 0 ? 0 : visit.hour, wet: weather.falling, unseen: far > 14 && cam.view !== 'planet' }).arrived;
    if (juniper.gone) return;
    if (came && !garden.juniper.named && player.mode === 'free' && !onCard) { garden.juniper.named = true; caption(JUNIPER.arrives); emit('save'); }
    if (J.clip === 'Pencil' && far < 5 && !garden.juniper.pencil) { garden.juniper.pencil = true; emit('save'); }
    keepOff(juniper.at().n);
  }

  // ---------- the frog ----------
  function lookAtFrog() {
    if (!frog.visible) { caption(visit.heardFrog && angler.fishing ? ANGLER.emptyPad : FROG.notYet); return; }
    if (settled()) { if (!player.perch) inspectFrog(); return; }      // from the dock's bench you lean over and look, and stay sitting
    walkTo(at(D.lookSpot[0], D.lookSpot[1]), 'inspect', 0.2);
  }
  function inspectFrog() {
    const lily = at(D.lily[0], D.lily[1]);
    if (!settled()) turnToward(player.w, toward(player.w, lily), Math.PI);
    frog.asked = frog.away >= 0; if (frog.asked) return;   // off its lily: it comes home first, then you lean in
    letGo(); if (settled()) { slide(); frogUntil = visit.time + 6; } else { cam.heading = toward(player.w, lily); cam.view = 'look'; }
    cam.override = 'frog';
    sing();
    emit('sound', { name: 'croak' });
    if (!garden.journal.pondFrog) {
      garden.journal.pondFrog = { foundAt: new Date(Date.now()).toISOString(), visit: garden.visits };
      visit.frogFoundThisVisit = true;
      caption(FROG.first);
      emit('discovery', { id: 'pondFrog', entry: JOURNAL.pondFrog, delay: 1.6 });
      emit('sound', { name: 'chime', delay: 1.4 });
      emit('save');
    } else caption(FROG.again);
  }

  // Off its lily and back, now and then, but only while nobody is looking closely: then it sits quite still (Serena's rule, D-107)
  function hopAbout(dt) {
    const wanted = cam.override === 'frog' || frog.asked || player.auto?.then === 'inspect', chatting = hatch.mode === 'quirk' && hatch.q?.kind === 'chatter';
    if (frog.away >= 0) {
      frog.away += dt; if (wanted || chatting) frog.away = homeward(frog.away);
      if (frog.away < TRIP) return;
      frog.away = -1; frog.hopIn = heldFrog === 'hop' ? 1.5 : 14 + hopRand() * 12;
      if (frog.asked) { frog.asked = false; if (settled() && !player.perch) inspectFrog(); else if (player.mode === 'free' && !player.auto && dist(player.w.n, at(D.lookSpot[0], D.lookSpot[1])) < 1.1) inspectFrog(); }
    } else if (wanted || chatting) frog.hopIn = Math.max(frog.hopIn, 5);
    else if (!reducedMotion && !['still', 'croak'].includes(heldFrog) && visit.time - frog.sangAt > 1.5 && (frog.hopIn -= dt) < 0) frog.away = 0;
  }

  // ---------- sitting ----------
  function sit() {
    if (player.mode === 'sitting') return;
    makeRoom();
    walkTo(benchFront(), 'sitdown', 0.18);
  }
  function sitDown() {
    player.mode = 'sitting'; player.seatT = 0; player.from = player.w.n; player.to = seatPoint(D.seats.player);
    setPlayerClip('Sit', 1, false);
    visit.satTogether = true;
    if (!garden.flags.satTogether) { garden.flags.satTogether = true; emit('save'); }
    cam.override = 'bench'; seat = seated(); letGo();
    emit('sound', { name: 'tap' });
  }
  function standUp() {
    if (player.mode !== 'sitting') return;
    if (player.perch) { player.mode = 'standing'; facingOn(); cam.override = null; return; }
    player.mode = 'standing'; player.seatT = 0; player.from = player.w.n; player.to = benchFront();
    setPlayerClip('Idle');
    facingOn(); cam.override = null;
  }

  // ---------- the hatchling ----------
  const LONG_STRETCH = { axolotl: 3.8, bear: 4.8, fox: 4.4 };   // a stretch with a yawn in it, finished before it follows you
  function wake() {
    if (hatch.mode !== 'waiting') return;
    if (visit.scene === 'cushion') { startGrowing(); return; }
    if (hatch.asleep) {
      hatch.asleep = false; hatch.stretch = 1.6; hatch.mode = 'waking'; hatch.wakeT = lop() && !reducedMotion ? 5.8 : LONG_STRETCH[garden.hatched?.family] && !reducedMotion ? LONG_STRETCH[garden.hatched.family] + (springs() ? 0.6 : 0) : 1.5;
      caption(HATCHLING.returns[0].wake); emit('sound', { name: 'trill' });
      diary(2.5);
    } else hatch.mode = visit.scene === 'bench' ? 'bench' : 'follow';
  }
  function pet() {
    if (hatch.mode === 'waiting') { wake(); return; }
    if (hatch.mode === 'cushion') { tuck(); return; }
    if (hatch.mode === 'tucked') { if (!visit.saidAsleep) { visit.saidAsleep = true; caption(GROWTH.asleep); } hatch.earT = [0.01, 0]; return; }
    if (hatch.mode === 'hollow' && hatch.asleep) { hatch.earT = [0.01, 0.2]; emit('sound', { name: 'trill', gain: 0.35 }); return; }   // fast asleep: an ear, and no more
    if (['sleepy', 'homeward', 'growing'].includes(hatch.mode)) { hatch.eyesClosedUntil = visit.time + 0.8; hatch.earT = [0.01, 0.2]; emit('sound', { name: 'trill', gain: 0.5 }); return; }
    hatch.squish = 1; hatch.eyesClosedUntil = visit.time + 1.3; hatch.earT = [0.01, 0.25]; hatch.petAt = visit.time;
    emit('sound', { name: 'trill' });
    if (hatch.mode === 'follow') hatch.look = 1.5;
    if (garden.charts && garden.hatched) emit('pet');   // the app offers a closer look at what the charts gave it
  }

  const hasFeelings = family => FEELS.includes(family);

  // ---------- admiring it (founder, December 9, 2026) ----------
  // From the card that tapping it brings up: it sits up tall, turns slowly round for you, looks back with
  // its eyes squeezed shut, and a line notices one thing the charts gave it.
  const MARK_WORDS = { blush: 'its rosy cheeks', freckles: 'its freckles', spots: 'the soft spots on its crown', crescent: 'the little gold crescent on its forehead' };
  const ORN_WORDS = { teardrop: 'little teardrops', sprig: 'leafy sprigs', scallops: 'soft scallops', waves: 'little waves' };
  function admire() {
    const H = garden.hatched, h = hatch;
    if (!H || opening || !['follow', 'favourite', 'bench', 'garden'].includes(h.mode) || h.jump) return false;
    let d = { n: H.name, family: H.family, ears: ownEars('ears') };
    if (garden.charts?.a && garden.charts?.b) {
      const t = traits(garden.charts);
      d = { ...d, coat: t.coat.a.element === t.coat.b.element ? t.coat.a.name : `${t.coat.a.name} and ${t.coat.b.name}`, mark: MARK_WORDS[t.markings[0].kind],
        orn: t.venus[0].shape === t.venus[1].shape ? ORN_WORDS[t.venus[0].shape] : `${ORN_WORDS[t.venus[0].shape]} and ${ORN_WORDS[t.venus[1].shape]}` };
    }
    const L = HATCHLING.admire, c = garden.hatchling;
    // The saved cursor counts skipped lines too. Read it before searching for this turn's caption.
    const before = c.admireCursor || 0;
    d.shy = hasFeelings(H.family) && admiration(before) === 'bashful';
    let line = null;
    for (let i = 0; i < L.length && !line; i++) { line = L[(c.admireCursor || 0) % L.length](d); c.admireCursor = (c.admireCursor || 0) + 1; }
    h.admire = { t: 0, from: h.mode, lift: h.lift, before }; h.mode = 'admire';
    caption(line); emit('sound', { name: 'trill' }); emit('save');
    // the camera comes round in front of it, low, with you at the edge of the frame, on whichever side it already is
    if (player.mode === 'free' && !player.auto && !cam.override) {
      const toYou = toward(h.w, player.w.n), side = v.cross(h.w.n, toYou);
      h.admire.side = v.dot(side, tangent(cam.heading, player.w.n)) > 0 ? -1 : 1;
      cam.override = 'admire';
    }
    return true;
  }
  function updateAdmire(dt) {
    const h = hatch, a = h.admire, t = (a.t += dt), toYou = toward(h.w, player.w.n);
    h.speed = 0; h.hop = 0; h.lift = ['bench', 'garden'].includes(a.from) ? a.lift : groundLift(h.w.n);
    if (t < 0.8) { turnToward(h.w, toYou, dt * 6); Object.assign(h.poseTo, { pitch: -0.2, ears: 0.55, tall: 0.12 }); }
    else if (t < 2.6) { h.w.f = rotate(h.w.f, h.w.n, (Math.PI * 2 / 1.8) * dt); Object.assign(h.poseTo, { pitch: -0.12, ears: 0.4, tall: 0.1 }); }   // slowly round
    else { turnToward(h.w, toYou, dt * 8); Object.assign(h.poseTo, { pitch: -0.22, ears: 0.6, tall: 0.1 }); if (!a.beamed) { a.beamed = true; h.squish = 0.8; h.cheerAt = visit.time; h.earT = [0.01, 0.01]; } h.eyesClosedUntil = visit.time + 0.2; }
    if (t > 3.6 || dist(player.w.n, h.w.n) > 5) { h.mode = a.from === 'favourite' ? 'follow' : a.from; h.admire = null; if (cam.override === 'admire') cam.override = null; }
  }
  function admirePose() {
    const h = hatch, toYou = toward(h.w, player.w.n), side = v.mul(v.cross(h.w.n, toYou), h.admire?.side ?? 1);
    const d = v.norm(v.add(v.mul(toYou, 0.75), v.mul(side, 1.0))), eye = v.norm(rotate(h.w.n, v.cross(h.w.n, d), 2.1 / RADIUS));
    const look = v.norm(v.add(v.mul(h.w.n, 0.8), v.mul(player.w.n, 0.2)));
    return { pos: surface(eye, 0.75), target: surface(look, 0.35), up: eye };
  }

  // ---------- carrying it (D-122, build plan 2.16) ----------
  // From the card that tapping it brings up. It comes round in front of you, you bend down, and up it goes, the way its own kind is carried. Your
  // hands are full then: you walk, gently, and it nods off if you keep on. Grown, it's the same bend, and only its front half comes up.
  const kindOf = () => stageOf(garden.hatched) === 'budling';
  const setHere = () => { return moves?.[stageOf(garden.hatched)]?.[garden.hatched?.family] || null; };
  function canLift() {
    return !carry && !!setHere() && !opening && !hatch.jump && !hatch.holding && player.mode === 'free' && !planting && !nestVisit.on && !orchard.held && !orchard.st.carried && !orchard.st.gift &&
      !visit.ended && !cam.tripod && ['follow', 'favourite', 'lead', 'bench', 'garden'].includes(hatch.mode);
  }
  const ahead = (n, f, metres) => v.norm(rotate(n, v.norm(v.cross(n, f)), metres / RADIUS));
  /** Is there room for it on the ground there: nothing in the way, as high as where you are, and dry */
  function roomAt(n) { const w = walker(n, player.w.f); walk(w, w.f, 0); return dist(w.n, n) < 0.01 && onWalkway(n) === onWalkway(player.w.n) && Math.abs(groundLift(n) - groundLift(player.w.n)) < 0.09; }
  function wayRound(reach, first) { const angles = [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5, Math.PI]; for (const a of angles) { const f = rotate(first, player.w.n, a); if (roomAt(ahead(player.w.n, f, reach))) return f; } return null; }
  function liftUp() {
    if (!canLift()) return false; const s = setHere(), d = dist(player.w.n, hatch.w.n);
    if (d > 1.7) { walkTo(hatch.w.n, 'carry', 1.1); return true; }
    const reach = reachOf(s), face = wayRound(reach, d > 0.05 ? toward(player.w, hatch.w.n) : player.w.f); if (!face) { caption(CARRYING.noRoom); return false; }
    games?.stop(); letGo(); outing = null; player.auto = null; player.speed = 0;
    carry = { c: createCarry(s, { still: reducedMotion, big: kindOf() }), meet: { f: face, n: ahead(player.w.n, face, reach), t: 0 }, home: false, said: {} };
    if (hatch.mode === 'bench' || hatch.mode === 'garden') { const to = hatch.mode === 'garden' ? littleOne(hatch.end).from : at(D.seats.hatchling[0], D.seats.hatchling[1] - 0.5); hatch.jump = { from: hatch.w.n, to, h0: hatch.lift, h1: groundLift(to), t: 0, mode: 'carried', face: tangent(v.sub(player.w.n, to), to) }; emit('sound', { name: 'hop' }); }
    if (hatch.q || hatch.mode === 'favourite') { hatch.q = null; hatch.favT = 0; }
    Object.assign(hatch, { mode: 'carried', still: false, lieTo: 0, lie: 0, hop: 0 }); if (cam.override && cam.override !== 'lift') cam.override = null;
    // the camera comes in beside the two of you, on whichever side it already is
    const side = rotate(face, player.w.n, 1.15), other = rotate(face, player.w.n, -1.15), from = v.mul(tangent(cam.heading, player.w.n), -1); cam.beside = garden.hatched.family === 'fox' || v.dot(side, from) > v.dot(other, from) ? 1.15 : -1.15;      // his face is on your left
    cam.besideF = face;
    if (cam.view === 'wander' && !inTheWay(liftPose().pos)) cam.override = 'lift';
    return true;
  }
  /** The Test room's: the same moment straight away, whoever's in the garden. home: already in your arms, and nodded off */
  function tryCarry(kind) {
    putBack(); games?.stop(); player.auto = null; const s = setHere(); if (!s || hatch.jump || hatch.asleep || player.mode !== 'free') return false;
    const f = wayRound(0.95, player.w.f); if (!f) return false; Object.assign(hatch, { mode: 'follow', w: walker(ahead(player.w.n, f, 0.95), v.mul(f, -1)), stretch: 0, admire: null, holding: null }); hatch.lift = groundLift(hatch.w.n);
    if (kind !== 'home') return liftUp();
    carry = { c: createCarry(s, { still: reducedMotion }), home: false, said: { drowsy: true, asleep: true } }; const c = carry.c; while (c.phase !== 'held') c.step(1 / 30); c.step(1); c.lull(99); hatch.mode = 'carried'; return true;
  }
  function liftPose() {
    const n = player.w.n, f = tangent(cam.besideF || player.w.f, n), out = rotate(f, n, cam.beside || 1.15), mid = surface(ahead(n, f, 0.22), player.lift + 0.78);
    return { pos: v.add(mid, v.add(v.mul(out, 3.9), v.mul(n, 0.55))), target: mid, up: n };
  }
  /** Straight back on its feet beside you, with no putting down: you've gone somewhere else */
  function putBack() {
    if (!carry) return; const was = carry; carry = null; if (cam.override === 'lift') cam.override = null; if (hatch.mode !== 'carried' && hatch.jump?.mode !== 'carried') return;
    if (!was.meet) { hatch.w = walker(was.ground || hatch.w.n, hatch.w.f); hatch.lift = groundLift(hatch.w.n); }
    if (hatch.jump) hatch.jump.mode = 'follow'; else hatch.mode = 'follow'; sequence = null; outing = null; quirkIdle = 0; favIdle = 0; hollowIdle = 0;
  }
  const carryPlace = P => { const c = carry.c, at = inArms(c.f, P.pos, P.quat), on = smooth(1 - clamp(c.f.k + c.f.at[1] * 5, 0, 1)), n = v.norm(at.pos), low = surface(n, groundLift(n) + Math.max(0, c.f.at[1]) * 0.9); return { pos: v.lerp(at.pos, low, on), quat: at.quat }; };      // the lawn is as round as the planet, so on the ground it's the ground that says how high
  function stepCarry(dt) {
    const h = hatch, c = carry.c, name = garden.hatched.name; h.mode = 'carried'; h.speed = 0;
    if (carry.meet) {
      const m = carry.meet, d = dist(h.w.n, m.n); m.t += dt; player.speed = 0; const faced = turnToward(player.w, m.f, dt * 5);
      if (d > 0.015) { const s = Math.min(1.5, 0.35 + d * 2.4); h.speed = s; turnToward(h.w, d > 0.12 ? toward(h.w, m.n) : toward(h.w, player.w.n), dt * 9); h.w.n = v.norm(v.lerp(h.w.n, m.n, Math.min(1, s * dt / d))); h.hopT += dt * (3.2 + s * 1.3); h.hop = 1; h.bounce = Math.abs(Math.sin(h.hopT)) * 0.07 * (reducedMotion ? 0.3 : 1) * Math.min(1, d * 4); }
      else { h.w.n = m.n; h.hop = 0; h.bounce = 0; const left = turnToward(h.w, toward(h.w, player.w.n), dt * 7); if (left < 0.03 && faced < 0.01) { player.w.f = tangent(m.f, player.w.n); carry.meet = null; emit('sound', { name: 'trill', gain: 0.5 }); } }
      h.lift = groundLift(h.w.n) + (h.bounce || 0); return;
    }
    if (carry.turn && turnToward(player.w, carry.turn, dt * 4) < 0.01) { player.w.f = tangent(carry.turn, player.w.n); carry.turn = null; c.down(); }
    const before = c.phase, was = c.drowse; c.step(dt, player.speed); if (lullRate > 1 && c.walking) c.lull(dt * (lullRate - 1));
    if (before === 'pickup' && c.phase === 'held') { if (cam.override === 'lift') { cam.override = null; cam.heading = v.mul(tangent(rotate(cam.besideF, player.w.n, cam.beside), player.w.n), -1); } caption(ownEars(CARRYING.up[garden.hatched.family](name))); }
    if (c.big && !carry.said.big && c.t > 2.2) { carry.said.big = true; caption(CARRYING.tooBig(name)); }
    if (!carry.said.drowsy && was < 0.15 && c.drowse >= 0.15) { carry.said.drowsy = true; caption(CARRYING.drowsy(name)); }
    if (!carry.said.asleep && c.asleep) { carry.said.asleep = true; caption((rooms.open ? CARRYING.asleep : CARRYING.asleepHere)(name)); }
    // where it is, for a tap and for the day it's set down again
    const P = { pos: surface(player.w.n, player.lift), quat: basisQuat(upright(player.w.n), tangent(player.w.f, upright(player.w.n))) }, place = carryPlace(P); h.w.n = v.norm(place.pos); h.lift = v.len(place.pos) - RADIUS;
    const q = place.quat, nose = [2 * (q[0] * q[2] + q[3] * q[1]), 2 * (q[1] * q[2] - q[3] * q[0]), 1 - 2 * (q[0] * q[0] + q[1] * q[1])]; if (c.phase !== 'held') h.w.f = tangent(nose, h.w.n);
    if (c.phase === 'held') { const spot = ahead(player.w.n, player.w.f, 0.5); carry.ground = roomAt(spot) ? spot : ahead(player.w.n, v.mul(player.w.f, -1), 0.6); }
    if (c.phase === 'gone') { const asleep = c.lulled; carry.ground = h.w.n; putBack(); h.look = 2; if (asleep) { h.stretch = 1.2; h.wokeAt = visit.time; } }
  }
  function putDown() {
    if (carry?.c.phase !== 'held' || carry.turn) return false; const face = wayRound(0.49, player.w.f); if (!face) { caption(CARRYING.noRoom); return false; }
    player.auto = null; player.speed = 0; carry.turn = face; carry.home = false; cam.besideF = face; if (cam.view === 'wander' && !cam.override && !inTheWay(liftPose().pos)) cam.override = 'lift'; return true;
  }
  /** All the way back, by the path the little ones know, in at the door and across to its bed. Steer at any time and it's only carrying again */
  function carryHome() {
    if (!carry?.c.asleep || carry.c.phase !== 'held' || !rooms.open) return false; letGo(); cam.override = null; carry.home = true;
    caption(CARRYING.home(garden.hatched.name)); homeNow(near(DOORWAY, 1.6) ? [] : yourWay(homeRoute(player.w.n, { onJetty: onWalkway(player.w.n) }))); return true;
  }
  // their path goes between the dock bench and the water, where only somebody small can get by. You go round the back of it
  function yourWay(route) {
    const bench = at(D.bench.x, D.bench.z), ends = [at(D.bench.x - 1.6, D.bench.z + 1), at(D.bench.x + 1.6, D.bench.z + 1)]; let last = player.w.n;
    return route.flatMap(p => { const way = dist(p, bench) < 1.3 ? [...ends].sort((a, b) => dist(a, last) - dist(b, last)) : [p]; last = way.at(-1); return way; });
  }
  /** Can you walk straight from one to the other? */
  function openWay(n, q, ok = () => true) { for (let k = 1, m = Math.ceil(dist(n, q) / 0.12); k < m; k++) { const p = v.norm(v.lerp(n, q, k / m)), w = walker(p, player.w.f); walk(w, w.f, 0); if (dist(w.n, p) > 0.03 || !ok(p)) return false; } return true; }
  // ---------- a tap on the ground (D-197) ----------
  // It's the walk you take to a bench or a friend, with nobody at the end of it. The stick, a new place or anything else you do takes over at once
  let spot = null; const strolling = () => player.auto?.then === 'ground', SPOT = { on: 0.12, stay: 0.6, off: 0.3 };
  const canStroll = () => !opening && !onCard && !rest && !planting && !nestVisit.on && !brushing && player.mode === 'free' && !player.perch && !cam.tripod && cam.view !== 'planet' && !(carry && (carry.c.phase !== 'held' || carry.turn || carry.meet));
  /** ray: where the finger pointed. Gives the place you've set off for, or null if that isn't somewhere to walk to */
  function strollTo(ray) {
    if (!canStroll()) return null; const n = groundUnder(ray, JETTY_LIFT, frame.trees); if (!n || dist(n, player.w.n) < 0.3) return null;
    letGo(); if (strolling() && dist(n, player.auto.point) < 0.25) return n;      // that's where you're going already
    walkTo(n, 'ground', 0.16); spot = { n, t: 0 }; emit('sound', { name: 'path' }); return n;
  }
  function stepSpot(dt) { if (spot && ((spot.t += dt) > SPOT.on + SPOT.stay + SPOT.off || player.auto?.point !== spot.n)) spot = null; }
  /** The stitched mark where you're going: it opens, stays a moment and closes. With Reduce Motion on, main.js only shows it and puts it away */
  const spotMark = () => spot && !cam.tripod ? { pos: surface(spot.n, groundLift(spot.n)), size: smooth(Math.min(1, spot.t / SPOT.on, (SPOT.on + SPOT.stay + SPOT.off - spot.t) / SPOT.off)) } : null;
  /** The way round whatever's between here and there, looked for a foot at a time. Empty if there isn't one */
  function roundIt(from, to, most = 11) {
    if (dist(from, to) > most) to = ahead(from, toward(walker(from, player.w.f), to), most - 2);      // as far as anybody would look
    const folk = [gardener, juniper].map(r => r.at()?.n).filter(Boolean), apart = n => folk.every(q => dist(n, q) > 0.75);      // round people as well
    const mid = v.norm(v.add(from, to)), f = tangent(v.sub(to, from), mid), x = v.cross(mid, f), long = dist(from, to), CELL = 0.24, N = Math.ceil((long / 2 + 2.4) / CELL), S = N * 2 + 1;
    const spot = i => ahead(ahead(mid, f, (Math.floor(i / S) - N) * CELL), x, (i % S - N) * CELL), all = Array.from({ length: S * S }, (_, i) => spot(i)), free = new Int8Array(S * S), open = i => free[i] ||= (w => (walk(w, w.f, 0), dist(w.n, all[i]) < 0.02 && apart(all[i]) ? 1 : -1))(walker(all[i], f));
    const gets = (n, q) => { const w = walker(n, tangent(f, n)); for (let k = dist(n, q) / 0.06 + 8; k > 0 && dist(w.n, q) > 0.08; k--) walk(w, toward(w, q), Math.min(0.06, dist(w.n, q))); return dist(w.n, q) <= 0.08; };      // free, and not on the far side of whatever you're up against
    const nearest = n => all.map((q, i) => [dist(q, n), i]).filter(([d, i]) => d < 1.2 && open(i) > 0).sort((p, q) => p[0] - q[0]).find(([, i]) => gets(n, all[i]))?.[1] ?? -1, a = nearest(from), z = nearest(to); if (a < 0 || z < 0) return [];
    const came = new Int32Array(S * S).fill(-1), cost = new Float32Array(S * S).fill(Infinity), queue = [a]; cost[a] = 0;
    for (let q = 0; q < queue.length; q++) { const i = queue[q], cx = i % S, cz = Math.floor(i / S); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = cx + dx, Z = cz + dz, j = Z * S + X; if (X < 0 || Z < 0 || X >= S || Z >= S || open(j) < 0 || dx && dz && (open(cz * S + X) < 0 || open(Z * S + cx) < 0)) continue; const c = cost[i] + Math.hypot(dx, dz); if (c < cost[j] - 1e-4) { cost[j] = c; came[j] = i; queue.push(j); } } }
    if (came[z] < 0) return []; const way = []; for (let i = z; i !== a; i = came[i]) way.unshift(all[i]);
    const clear = (n, q) => openWay(n, q, apart);
    const corners = []; let here = way[0]; if (here) corners.push(here); for (let k = 1; k < way.length; k++) if (k === way.length - 1 || !clear(here, way[k + 1])) { corners.push(way[k]); here = way[k]; } return corners;
  }
  function homeNow(route = []) { const left = [...route]; while (left.length > 1 && dist(player.w.n, left[0]) < 0.45) left.shift(); const next = left.shift(); if (next) player.auto = { point: next, then: 'carryhome', arrive: left.length ? 0.4 : 0.3, route: left }; else walkTo(DOORWAY, 'inside', 0.5); }
  function carryAction() {
    if (carry.c.phase !== 'held' || carry.turn || player.auto && !strolling()) return null; if (carry.c.asleep && rooms.open) return { id: 'carry:home', label: CARRYING.buttons.home };
    if ((near(COTTAGE_DOOR, 1.5) || near(DOORWAY, 0.9)) && rooms.open) return { id: 'door', label: 'Go inside' }; return { id: 'carry:down', label: CARRYING.buttons.down };
  }
  // what you can still do with your arms full: read a sign, talk to anybody, go in. Anything else, and it says why not
  function withArmsFull(id) {
    if (carry.c.phase !== 'held') return false; if (id === 'hatchling') { emit('pet'); return false; } if (id === 'door' && rooms.open || id.startsWith('waymark:') || ['angler', 'gardener', 'juniper', 'birdsong'].includes(id)) return true;
    caption(CARRYING.full(garden.hatched.name)); return false;
  }

  // ---------- brushing (D-122, build plan 2.15) ----------
  // Close up, on the felt rug, while the garden waits (app/brush-play.js). The little one's own habits decide what it makes of it. Nothing's kept
  let brushing = null, heldManner = '';
  function canBrush() {
    return !brushing && !rest && !carry && !!garden.hatched && !opening && !hatch.jump && !hatch.holding && !hatch.asleep && player.mode === 'free' && !player.auto && !planting && !nestVisit.on && !orchard.held && !orchard.st.carried && !orchard.st.gift &&
      !visit.ended && !cam.tripod && ['follow', 'favourite', 'lead'].includes(hatch.mode) && dist(player.w.n, hatch.w.n) < 3.2;
  }
  /** One go of it, for the close-up stage (activity-stage.js). It's over when you've had enough */
  function claimBrush() {
    if (!canBrush()) return null; games?.stop(); letGo(); outing = null; const H = garden.hatched, mode = hatch.mode, mind = createBrushing({ stage: stageOf(H), family: H.family, manner: heldManner || mannerOf(H.quirks) }, { still: reducedMotion });
    return brushing = { kind: 'brush', mind, valid: () => !!brushing && hatch.mode === mode && player.mode === 'free' && !visit.ended, send: () => mind.stroke(), sample: () => ({ ready: mind.ready, done: false, face: mind.feeling }),
      finish(leave) { if (!brushing) return; brushing = null; if (!leave || !mind.strokes) return; hatch.squish = 1; hatch.cheerAt = visit.time; hatch.earT = [0.01, 0.2]; hatch.look = 1.5; caption(BRUSHING.after[mind.manner](H.name)); } };
  }
  /** The Test room's: it's beside you, and ready */
  function tryBrush() {
    putBack(); upAndAbout(); games?.stop(); player.auto = null; if (!garden.hatched || hatch.jump || hatch.asleep || player.mode !== 'free') return false;
    Object.assign(hatch, { mode: 'follow', w: walker(ahead(player.w.n, player.w.f, 0.95), v.mul(player.w.f, -1)), stretch: 0, admire: null, holding: null, q: null }); hatch.lift = groundLift(hatch.w.n); return canBrush();
  }

  // ---------- lying in the grass (D-122, build plan 2.15) ----------
  // From the same card. You find a clear bit of grass, it comes round to your left, and the two of you go down together, each in its own way. You're
  // there until you'd like to get up, and nothing is kept of it. Steer, and you're up. Rain gets you both up too
  function canRest() {
    return !rest && !brushing && !carry && !!garden.hatched && !opening && !trial && !hatch.jump && !hatch.holding && !hatch.asleep && player.mode === 'free' && !planting && !nestVisit.on && !orchard.held && !orchard.st.carried && !orchard.st.gift &&
      !visit.ended && !cam.tripod && !weather.falling && weather.damp < 0.35 && ['follow', 'favourite', 'lead'].includes(hatch.mode);
  }
  const beside2 = (n, f, left, along) => { const q = ahead(n, f, along); return Math.abs(left) < 1e-4 ? q : ahead(q, v.cross(q, tangent(f, q)), left); };
  /** A way to lie down here with nothing in the way, as near as can be to facing the camera */
  function clearGrass(first) {
    const n = player.w.n, folk = [gardener, juniper].map(r => r.at()?.n).filter(Boolean); if (onWalkway(n)) return null;
    let best = null, least = Infinity;      // the clearest sky behind you, and the less turning about the better
    for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.25, -1.25, 1.7, -1.7, 2.3, -2.3, Math.PI]) {
      const f = rotate(first, n, a); if (!PATCH.every(([left, along]) => { const q = beside2(n, f, left, along); return roomAt(q) && folk.every(p => dist(p, q) > 0.6); })) continue;
      const view = restView(n, f), on = v.norm(v.sub(view.target, view.pos)); if (inTheWay(view.pos)) continue;
      const hides = TREES.reduce((sum, t) => { const to = v.sub(v.mul(t.n, RADIUS + t.crown), view.pos), far = v.len(to), off = Math.acos(clamp(v.dot(to, on) / far, -1, 1)), wide = Math.atan(t.reach / far); return sum + (far < 16 && off - wide < 0.35 ? wide * (off < 0.3 ? 2 : 1) : 0); }, Math.abs(a) * 0.12 + (leaves(view.pos) ? 2.5 : 0) + (walls(view.pos, on, n) ? 2 : 0));
      if (hides < least) { least = hides; best = f; }
    }
    return best;
  }
  const walls = (eye, on, up) => [-0.3, 0, 0.3].some(a => [4, 6, 8, 11].some(d => inTheWay(v.add(eye, v.mul(v.add(rotate(on, up, a), v.mul(up, 0.12)), d)))));      // the cottage, or the Nest
  function lieDown() {
    if (!canRest()) return false; const face = clearGrass(v.mul(tangent(cam.heading, player.w.n), -1)); if (!face) { caption(RESTING.noRoom); return false; }
    games?.stop(); letGo(); outing = null; player.auto = null; player.speed = 0; if (hatch.q || hatch.mode === 'favourite') { hatch.q = null; hatch.favT = 0; }
    const H = garden.hatched, S = stageOf(H), place = lieBeside(S, H.family), n = player.w.n, spot = beside2(n, face, place.left, place.along), side = v.cross(n, face);
    // how the lawn falls away behind you, so your head comes down onto it
    const up = upright(n), here = surface(n, groundLift(n)), low = along => { const q = ahead(n, face, along); return v.dot(v.sub(surface(q, groundLift(q)), here), up); }, drop = Math.atan2(low(-0.2) - low(-1.1), 0.9) * 180 / Math.PI;
    rest = { c: createRest({ stage: S, family: H.family }, { still: reducedMotion, drop: clamp(drop, -8, 10), neck }), f: face, n: spot, face: rotate(tangent(face, spot), spot, place.face), side, meet: { t: 0, round: v.dot(v.sub(hatch.w.n, n), side) < 0.3 / RADIUS }, turn: 0, tilt: 0, said: 0 };
    Object.assign(hatch, { mode: 'resting', still: false, lieTo: 0, lie: 0, hop: 0, admire: null }); cam.view = 'wander'; cam.override = 'rest'; emit('sound', { name: 'trill', gain: 0.5 }); return true;
  }
  function restView(n, f, turn = 0, tilt = 0) {
    const mid = beside2(n, f, 0.3, -0.5), d = rotate(tangent(f, mid), mid, 0.2 + turn), up = v.norm(mid), base = surface(mid, groundLift(mid));
    // low down beyond your feet, with the two of you along the bottom of the picture and the sky over the rest
    return { pos: v.add(base, v.add(v.mul(d, 3.7), v.mul(up, 1.5))), target: v.add(base, v.mul(up, 0.74 + tilt)), up };
  }
  /** The trees that would be between you and the clouds. Settled once, so none of them comes back while you look about */
  function openSky() {
    const view = restView(player.w.n, rest.f), on = v.norm(v.sub(view.target, view.pos));
    return treesInTheWay(player.w.n, view.pos, [[0, 0.18], [0, 0.34], [0, 0.5], [-0.2, 0.34], [0.2, 0.34]].map(([a, high]) => v.add(view.pos, v.mul(v.add(rotate(on, view.up, a), v.mul(view.up, high)), 14))));
  }
  const restPose = () => restView(player.w.n, rest?.f || lastRest.f, rest?.turn || 0, (rest?.tilt || 0) + (rest && !reducedMotion ? smooth(rest.c.up) * 0.07 : 0));
  function getUp() {
    if (!rest) return false; if (rest.meet) { upAndAbout(); return true; } if (!rest.c.rise()) return false;
    lastRest = { f: rest.f }; cam.override = null; cam.heading = v.mul(tangent(rest.f, player.w.n), -1); return true;
  }
  /** On your feet, both of you, whatever you were in the middle of */
  function upAndAbout() {
    if (!rest) return; lastRest = { f: rest.f }; if (cam.override === 'rest') cam.override = null; rest = null; setPlayerClip('Idle');
    if (hatch.mode === 'resting') hatch.mode = 'follow'; sequence = null; quirkIdle = 0; favIdle = 0; hollowIdle = 0;
  }
  function stepRest(dt) {
    const h = hatch, c = rest.c, name = garden.hatched.name; h.mode = 'resting'; h.speed = 0; player.speed = 0;
    if (rest.meet) {
      const m = rest.meet, goal = m.round ? ahead(player.w.n, rest.f, 0.8) : rest.n, d = dist(h.w.n, goal); m.t += dt; const faced = turnToward(player.w, rest.f, dt * 4);
      if (m.round && d < 0.25) m.round = false;
      if (m.round || d > 0.015) { const s = Math.min(1.5, 0.35 + d * 2.4) + (m.round ? 0.4 : 0); h.speed = s; turnToward(h.w, toward(h.w, goal), dt * 9); h.w.n = v.norm(v.lerp(h.w.n, goal, Math.min(1, s * dt / Math.max(d, 1e-4)))); h.hopT += dt * (3.2 + s * 1.3); h.hop = 1; h.bounce = Math.abs(Math.sin(h.hopT)) * 0.07 * (reducedMotion ? 0.3 : 1) * Math.min(1, d * 4); }
      else { h.w.n = rest.n; h.hop = 0; h.bounce = 0; if (turnToward(h.w, rest.face, dt * 7) < 0.03 && faced < 0.01) { player.w.f = tangent(rest.f, player.w.n); h.w.f = rest.face; rest.meet = null; } }
      h.lift = groundLift(h.w.n) + (h.bounce || 0); if (m.t > 9) { h.w.n = rest.n; m.round = false; } return;
    }
    c.step(dt); h.w = walker(rest.n, c.spin ? rotate(rest.face, rest.n, c.spin * Math.PI * 2) : rest.face); h.lift = groundLift(rest.n);
    if (!rest.said && c.k > 0.5) { rest.said = 1; caption(RESTING.down[stageOf(garden.hatched)][garden.hatched.family](name)); emit('sound', { name: 'hop', gain: 0.5 }); }
    const night = skyAt(visit.hour).stars > 0.5; if (c.phase === 'lie' && c.seen > (rest.shown || 0)) { rest.shown = c.seen; h.look = 0; const L = night ? RESTING.stars : RESTING.clouds; if (c.seen <= L.length) caption(L[c.seen - 1](name)); if (c.seen % 2) h.earT = [0.01, 0.01]; }
    if (weather.falling && c.phase !== 'up') { caption(RESTING.rain); getUp(); }
    if (c.phase === 'gone') upAndAbout();
  }
  /** The Test room's: straight there, wherever you are, with whoever's in the garden */
  function tryRest() {
    putBack(); upAndAbout(); games?.stop(); player.auto = null; if (!garden.hatched || hatch.jump || hatch.asleep || player.mode !== 'free') return false;
    const side = v.cross(player.w.n, v.mul(tangent(cam.heading, player.w.n), -1)); Object.assign(hatch, { mode: 'follow', w: walker(ahead(player.w.n, side, 0.9), player.w.f), stretch: 0, admire: null, holding: null }); hatch.lift = groundLift(hatch.w.n); return lieDown();
  }

  // ---------- growing up (design 5, "Budling") ----------
  // Once the last page is found it yawns and leads you home, along the path and round the pond, to its
  // cushion by the cottage door. You tuck it in; then a bedtime-to-morning, or the next visit, and it wakes
  // bigger, examines its paws and the two wing buds on its back, and stands against the doorframe for a new
  // pencil mark. Saved at each step, so closing the page part way never loses it, and never reversed.
  const iso = () => new Date(now + visit.time * 1000).toISOString();
  const growthPending = () => !!(garden.hatched?.growth?.sleepy && !garden.hatched.growth.tucked && stageOf(garden.hatched) === 'hatchling');
  function budColours() {
    if (garden.charts?.a && garden.charts?.b) { const t = traits(garden.charts); return [t.coat.a.name, t.coat.b.name]; }
    return ['in one of your colours', 'in the other'];
  }
  // the founder's menu: grow up now, for testing, whatever pages are left (they can still be found later)
  function growTest() {
    const H = garden.hatched;
    if (!H || opening || stageOf(H) !== 'hatchling' || H.growth?.tucked) return false;
    H.growth = { ...(H.growth || {}), sleepy: H.growth?.sleepy || iso(), test: true };
    visit.sleepyAt = visit.time + 0.5;
    emit('save');
    return true;
  }
  // off the Moon Garden's bench, back to the grass at its own end
  function hopDown(mode) {
    const down = littleOne(hatch.end).from; hatch.jump = { from: hatch.w.n, to: down, h0: hatch.lift, h1: groundLift(down), t: 0, mode, face: tangent(v.sub(down, hatch.w.n), down) }; emit('sound', { name: 'hop' });
  }
  function getSleepy() {
    const h = hatch;
    visit.sleepyAt = null; h.sleepT = 0; h.home = null; h.yawned = false;
    if (h.mode === 'bench') {
      const down = at(D.seats.hatchling[0], D.seats.hatchling[1] - 0.5);
      h.jump = { from: h.w.n, to: down, h0: h.lift, h1: 0, t: 0, mode: 'sleepy', face: facePond(down) };
      emit('sound', { name: 'hop' });
    } else if (h.mode === 'garden') hopDown('sleepy');
    else h.mode = 'sleepy';
    emit('portrait', { stage: 'hatchling' });   // the app keeps its hatchling portrait for the Bond Book
  }
  function tuck() {
    const h = hatch, H = garden.hatched;
    if (h.mode !== 'cushion') return false;
    if (dist(player.w.n, TUCK_SPOT) > 0.6 && player.mode !== 'sitting' && !player.tucking) { player.tucking = true; walkTo(TUCK_SPOT, 'tuck', 0.3); return true; }
    player.tucking = false;
    turnToward(player.w, toward(player.w, CUSHION.n), Math.PI);
    h.mode = 'tucked'; h.asleep = true; h.lieTo = 1; visit.blanketTo = 1;
    H.growth = { ...H.growth, tucked: iso() };
    caption(GROWTH.tuck(H.name)); emit('sound', { name: 'shuffle', gain: 0.6 });
    if (player.mode === 'free') cam.override = 'cushion';
    emit('save');
    emit('tucked', { name: H.name, delay: 2.6 });
    return true;
  }
  // "Sleep until morning": the evening ends here, and the app starts the next day's visit in the morning
  function sleepTillMorning() {
    if (hatch.mode !== 'tucked' || visit.ended) return false;
    garden.flags.eveningsEnded++;
    visit.ended = true;
    emit('save');
    emit('night', { name: garden.hatched.name });
    return true;
  }
  function startGrowing() {
    const h = hatch;
    h.asleep = false; h.mode = 'growing'; h.grow = { phase: 'stretch', pt: 0, said: {} }; h.stretch = 1.6; h.lieTo = 0;
    caption(GROWTH.stretch); emit('sound', { name: 'trill' });
    if (player.mode === 'free' && !player.auto) cam.override = 'cushion';
  }
  const STEP_FOOT = () => COTTAGE.at(JAMB.stand[0], 5.4);
  function updateGrowing(dt, stepToward, slow) {
    const h = hatch, g = h.grow, t = (g.pt += dt), once = id => (g.said[id] ? false : (g.said[id] = true));
    const pose = (pitch, roll, ears, tall) => Object.assign(h.poseTo, { pitch, roll, ears, tall });
    const next = phase => { g.phase = phase; g.pt = 0; };
    const hop = (to, h1, dur) => {   // a hop from where it is to `to`, landing at height h1
      g.hop ||= { from: h.w.n, h0: h.lift };
      const k = Math.min(1, t / dur);
      h.w.n = v.norm(v.lerp(g.hop.from, to, smooth(k))); h.lift = g.hop.h0 + (h1 - g.hop.h0) * smooth(k) + Math.sin(Math.PI * k) * 0.3 * slow;
      if (k >= 1) { g.hop = null; h.squish = 0.35; emit('sound', { name: 'hop' }); return true; }
      return false;
    };
    h.speed = 0; h.hop = 0;
    const toYou = toward(h.w, player.w.n);
    switch (g.phase) {
      case 'stretch':   // the long sleepy stretch, then sitting up to look at you
        h.lift = CUSHION.top;
        if (t > 1.6) { turnToward(h.w, toYou, dt * 3); pose(-0.1, 0, 0.3, 0.12); }
        if (t > 2.4) next('paws');
        break;
      case 'paws':      // down at its paws, turning one over
        h.lift = CUSHION.top;
        if (once('examine')) caption(ownEars(GROWTH.examine));
        pose(0.5, Math.sin(t * 3) * 0.18, 0.2, 0);
        if (t > 2.0) next('buds');
        break;
      case 'buds': {    // round at its back, one way and the other; they turn too; then round after them
        h.lift = CUSHION.top;
        if (once('buds')) { const [a, b] = budColours(); caption(GROWTH.buds(a, b)); }
        const w = t < 0.7 ? 2.5 : t < 1.1 ? 0 : t < 2.0 ? -3.5 : t < 2.8 ? 7.85 * slow : 0;
        h.w.f = rotate(h.w.f, h.w.n, w * dt);
        if (t > 2.0 && t < 2.8) h.lift += Math.abs(Math.sin(t * 9)) * 0.05 * slow;
        pose(0.1, t < 2.0 ? (t < 1.1 ? 0.3 : -0.3) : 0, 0.4, 0.05);
        if (t > 0.8 && once('twitch1')) h.glad = 1;
        if (t > 2.8) { h.glad = 1; next('glad'); }
        break;
      }
      case 'glad':      // and back round to you, very pleased about all of it
        h.lift = CUSHION.top;
        turnToward(h.w, toYou, dt * 6); pose(-0.2, 0, 0.6, 0.12);
        if (t > 0.3 && once('wiggle')) { h.squish = 1; h.eyesClosedUntil = visit.time + 0.7; emit('sound', { name: 'trill' }); }
        if (t > 1.0) next('down');
        break;
      case 'down':      // off the cushion
        turnToward(h.w, toward(h.w, APPROACH), dt * 8);
        if (hop(APPROACH, groundRise(APPROACH), 0.5)) { next('tostep'); if (player.mode === 'free' && !player.auto) cam.override = 'measure'; }
        break;
      case 'tostep':    // to the foot of the steps
        if (dist(h.w.n, STEP_FOOT()) > 0.12 && t < 4) stepToward(STEP_FOOT(), 1.3, dt);
        else next('up');
        break;
      case 'up': {      // up onto the top step, with its back to the doorframe
        const M = measureSpot();
        turnToward(h.w, tangent(COTTAGE_FRAME.f, h.w.n), dt * 8);
        if (hop(M.n, M.lift, 0.55)) { h.place = M; next('measure'); }
        break;
      }
      case 'measure':   // very straight against the jamb while you pencil the line, and the date
        pose(-0.05, 0, 0.5, 0.16);
        if (t > 0.9 && once('mark')) {
          visit.measured = true;
          const H = garden.hatched; H.growth = { ...H.growth, woke: iso() };
          caption(GROWTH.measure); emit('sound', { name: 'tap', gain: 0.5 }); emit('sound', { name: 'tap', gain: 0.4, delay: 0.25 });
          emit('portrait', { stage: 'budling' });   // and its first budling portrait, beside the hatchling one
          emit('save');
        }
        if (t > 3.4) { h.place = null; h.lift = measureSpot().lift; next('off'); }
        break;
      case 'off':       // and down again, to get on with the day
        turnToward(h.w, toYou, dt * 6);
        if (hop(STEP_FOOT(), groundRise(STEP_FOOT()), 0.5)) {
          h.mode = 'follow'; h.grow = null; visit.scene = null;
          if (cam.override === 'cushion' || cam.override === 'measure') cam.override = null;
          if (visit.morning > 0) visit.dayAt = visit.time + 4;
          hint('budling', 3); diary(9);
        }
        break;
    }
  }

  // ---------- ending the evening ----------
  // through the purple door (D-134). Once the rooms can be walked in, going in is just going in, and the evening ends upstairs at the beds
  function goIn() {
    games?.stop();
    if (hatch.mode === 'cushion') { tuck(); return; }
    if (!rooms.open) return goInside();
    letGo(); player.auto = null; player.speed = 0; setPlayerClip('Idle'); if (carry && (carry.c.phase !== 'held' || carry.turn)) putBack(); emit('indoors', { with: COMES.includes(hatch.mode), ...(carry ? { carried: carry.c, home: !!carry.home } : {}) });
  }
  const COMES = ['carried', 'follow', 'bench', 'garden', 'favourite', 'lead', 'quirk', 'hollow', 'apple'], rooms = { open: false };
  /** Back out on the mat, facing the garden, with the little one beside you if it came in. */
  function comeOut(together, carried = null) {
    outing = null; if (!carried) putBack(); else { carry = { c: carried, home: false, said: { drowsy: carried.lulled, asleep: carried.asleep } }; hatch.mode = 'carried'; }
    games?.stop();
    player.w.n = DOORWAY; player.w.f = tangent(COTTAGE_FRAME.f, DOORWAY); player.lift = groundLift(DOORWAY); player.mode = 'free'; player.perch = null; player.auto = null; player.speed = 0; setPlayerClip('Idle');
    if (together && !carry) Object.assign(hatch, { mode: 'follow', asleep: false, jump: null, speed: 0, w: walker(COTTAGE.at(0.55, 4.3), COTTAGE_FRAME.f) });
    cam.view = 'wander'; cam.override = null; cam.blend = 0; cam.heading = tangent(rotate(COTTAGE_FRAME.f, DOORWAY, Math.PI - 0.45), DOORWAY);      // from the garden, looking back at the open door as you come out of it
    cam.lastPose = null; glide = null;
  }
  function goInside() {
    if (hatch.mode === 'cushion') { tuck(); return; }
    emit('end', bedtime());
  }
  /** What the Goodnight note says. Nothing's decided by reading it: the garden is saved as you play, whether you go to bed or not (D-135) */
  function bedtime() {
    return { title: EVENING_END.title, lines: EVENING_END.lines({ frogFound: !!garden.journal.pondFrog, satTogether: visit.satTogether || garden.flags.satTogether, metBirdsong: birdsong.night.metBirdsong, looked: birdsong.night.looked, apple: orchard.st.given > 0,
      tucked: hatch.mode === 'tucked', grew: visit.measured }) };
  }
  /** The evening's over, because you've chosen to go */
  function turnIn() {
    games?.stop(); if (!visit.ended) { garden.flags.eveningsEnded++; visit.ended = true; } emit('save'); }

  // ---------- what can be tapped ----------
  function targets() {
    if (opening) return opening.phase === 'egg' ? [{ id: 'egg', centre: opening.at(egg.height * 0.5), radius: 0.45 }] : [];
    const list = [
      { id: 'hatchling', centre: surface(hatch.w.n, hatch.lift + 0.3 * STAGE_SCALE[stageOf(garden.hatched)]), radius: 0.32 * STAGE_SCALE[stageOf(garden.hatched)] },
      { id: 'frog', centre: surface(at(D.lily[0], D.lily[1]), 0.12), radius: 0.3 },
      { id: 'bench', centre: surface(seatPoint(D.seats.player), 0.45), radius: 0.45 },
      { id: 'door', centre: surface(COTTAGE_DOOR, 1.2), radius: 0.75 },
    ];
    if (!angler.gone) list.unshift({ id: 'angler', centre: surface(seatPoint(angler.seat), 0.8), radius: 0.55 });
    if (dist(player.w.n, M.n) < 14) list.push({ id: 'gardener', centre: surface(gardener.at().n, gardener.eye - 0.45), radius: 0.5 });
    if (byJuniper(11)) list.push({ id: 'juniper', centre: surface(juniper.at().n, juniper.eye - 0.45), radius: 0.5 });
    list.push(...birdsong.targets(), ...(birdsong.home ? [] : [button.target()]), ...orchard.targets());
    WAYMARKS.forEach((w, i) => { if (dist(w.n, player.w.n) < 16) list.push({ id: 'waymark:' + i, centre: surface(w.n, w.kind === 'sign' ? 1.3 : 0.7), radius: w.kind === 'sign' ? 0.55 : 0.4 }); });
    if (dist(player.w.n, M.n) < 14) list.push({ id: 'gardenbench', centre: inGarden([RAIL, SIZE.seat + 0.15, 0]).pos, radius: 0.5 * M.scale });
    if (canPlant() && near(M.n, 5)) {
      if (garden.seeds.length > 12) list.push({ id: 'beds', centre: inGarden([0,0.42,0]).pos, radius: 0.42 });
      SPOTS.plots.forEach((p,i) => list.push({ id: 'soil:' + i, centre: M.spot(p).pos, radius: 0.29 }));
    }
    // you: head and body, with nothing to spare round them. You're in the middle of the picture, so near your edges anything else under the finger comes first
    if (['free', 'sitting'].includes(player.mode) && !planting && !nestVisit.on && !cam.tripod && !carry) { const low = player.lift - (player.mode === 'sitting' ? 0.25 : 0); for (const [up, radius] of [[1.28, 0.46], [0.5, 0.36]]) list.push({ id: 'player', centre: surface(player.w.n, low + up), radius, last: true }); }
    return player.mode === 'sitting' ? list.filter(t => t.id !== (player.perch ? 'gardenbench' : 'bench')) : list;
  }
  function tap(id) {
    games?.stop(); if (strolling()) player.auto = null;
    if (planting || nestVisit.on) return;
    if (id === 'beds') {
      bed = bed ? bed - 1 : latestBed(garden.seeds); row = null;
      return caption('Moon Garden · ' + (bed + 1) + ' of ' + (latestBed(garden.seeds) + 1));
    }
    if (id.startsWith('soil:')) {
      const i = Number(id.slice(5)), label = flowerBed().labels[i]; if (label && !settled()) takeHold(id);
      return label ? caption(label) : requestSeed(i);
    }
    if (opening) { if (id === 'egg') warmEgg(); return; }
    if (rest) { if (id === 'hatchling' && rest.c.settled) { hatch.squish = 0.6; hatch.eyesClosedUntil = visit.time + 1.1; hatch.earT = [0.01, 0.25]; emit('sound', { name: 'trill', gain: 0.5 }); } return; }      // a pat, without getting up
    if (carry && !withArmsFull(id)) return;
    if (id === 'angler' && angler.gone) return;
    if (settled() && !(['hatchling', 'angler', 'frog'].includes(id) && !player.perch || id === 'hatchling' || id === 'gardener' && byGardener(2.1) || id.startsWith('waymark:'))) return;
    emit('sound', { name: 'tap' });
    if (!settled()) { if (holdable(id)) takeHold(id); else if (['frog', 'bench', 'gardenbench', 'door'].includes(id) || id.startsWith('waymark:')) letGo(); }
    if (id.startsWith('orchard:')) { orchardTap(id); return; }
    if (id === 'hatchling' && hatch.mode === 'cushion') { tuck(); return; }
    if (id === 'hatchling' && orchard.held && dist(player.w.n, hatch.w.n) < 2.5) { orchardTap('orchard:give'); return; }
    if (id === 'hatchling' && quirkOpen()) { if (dist(player.w.n, hatch.w.n) < 3.2 || player.mode === 'sitting') respondQuirk(); else walkTo(hatch.w.n, 'quirk', 0.8); return; }
    if (id === 'hatchling') { if (dist(player.w.n, hatch.w.n) < 2.5 || player.mode === 'sitting') pet(); else walkTo(hatch.w.n, 'pet', 0.6); return; }
    if (id === 'angler') { if (near(seatPoint(angler.seat), 1.7)) talk(); else walkTo(at(angler.seat[0] - 0.42, angler.seat[1] - 0.6), 'talk', 0.3); return; }
    if (id === 'juniper') { if (juniper.gone) return; const n = juniper.at().n; if (byJuniper(2.1)) talkJuniper(); else walkTo(v.norm(v.add(n, v.mul(tangent(v.sub(player.w.n, n), n), 1.15 / RADIUS))), 'juniper', 0.4); return; }
    if (id === 'gardener') { const n = gardener.at().n; if (byGardener(2.1)) talkGardener(); else walkTo(v.norm(v.add(n, v.mul(tangent(v.sub(n, M.n), n), 1.15 / RADIUS))), 'gardener', 0.4); return; }
    if (id === 'frog') { if (player.mode === 'sitting' && !frog.visible) { caption(FROG.notYet); return; } lookAtFrog(); return; }
    if (id.startsWith('waymark:')) { const w = WAYMARKS[+id.slice(8)]; if (near(w.n, 2.4) || player.mode === 'sitting') readWaymark(id); else walkTo(waymarkSpot(w, 1.25, 0.95 * (w.look || 1)), id, 0.3); return; }
    if (id === 'bench') { sit(); return; }
    if (id === 'gardenbench') { sitInGarden(); return; }
    if (id === 'button') { if (button.flying) return; if (dist(player.w.n, button.n) < 2.4) greetButton(); else walkTo(button.st.at === 'hat' ? birdsong.talkSpot() : HILL.at(...(button.st.at === 'chair' ? [2.35, 0.0] : [1.55, -0.25])), 'button', 0.3); return; }
    if (id === 'birdsong' || id === 'telescope' && birdsong.telescopeTap() === 'talk') { if (near(birdsong.bird.n, 1.9)) { faceBird(); birdsong.talk(); } else walkTo(birdsong.talkSpot(), 'birdsong', 0.3); return; }
    if (id === 'telescope') { if (birdsong.telescopeTap() === 'look') lookThrough(); else caption(BIRDSONG_CAPPED); return; }
    if (id === 'door') { if (near(DOORWAY, 0.6)) goIn(); else walkTo(near(DOORWAY, 3) ? DOORWAY : COTTAGE_DOOR, near(DOORWAY, 3) ? 'inside' : 'doorstep', 0.5); }
  }
  // a signpost or a ribbon (D-130): you turn to it, and say what's on it
  let reading = null;
  const waymarkSpot = (w, out, side) => v.norm(v.add(w.n, v.add(v.mul(w.frame.f, out / RADIUS), v.mul(w.frame.r, side / RADIUS))));
  function readWaymark(id) {
    const w = WAYMARKS[+id.slice(8)]; caption(WAYMARK_LINES[w.at || 'ribbon']);
    if (player.mode === 'free') { player.w.f = toward(player.w, w.n); reading = { w, until: visit.time + 4.5, side: pastYou(w) }; cam.override = 'waymark'; }
  }
  // from in front, a little to one side, so you aren't standing in your own way
  const READ = w => (w.kind === 'sign' ? [3.1, -0.35 * (w.look || 1)] : [2.4, -0.45 * (w.look || 1)]);      // how far out it's read from, and how far to one side
  // Walk up and you're sent to stand beside it. Already stood in front, your head would be over the words (D-138), so it's read past your shoulder
  function pastYou(w) {
    const d = v.sub(player.w.n, w.n), out = v.dot(d, w.frame.f) * RADIUS, x = v.dot(d, w.frame.r) * RADIUS, [far, side] = READ(w); if (out < 0.3 || out > far || Math.abs(x - side * out / far) > 0.62) return side;
    return [x - 0.66, x + 0.66].map(s => Math.max(-2.4, Math.min(2.4, s * far / out))).sort((a, b) => Math.abs(a - side) - Math.abs(b - side)).find(s => { const n = waymarkSpot(w, far, s); return !inTheWay(surface(n, 1.5)) && !TREES.some(t => dist(n, t.n) < t.reach * 0.9); }) ?? side;
  }
  const waymarkPose = () => { const { w, side } = reading, sign = w.kind === 'sign', k = w.look || 1; return { pos: surface(waymarkSpot(w, READ(w)[0], side), sign ? 1.75 : 1.25), target: surface(waymarkSpot(w, 0, 0.12 * k), sign ? 1.12 : 0.62), up: w.n }; };
  // ---------- the orchard ----------
  // while a tree is being shaken, the camera steps back down the avenue to see the whole tree, you and
  // the little one, and that tree stays solid instead of fading (the founder couldn't see the shake, D-023)
  let shakeView = null;
  function shakePose() {
    // looking up the row from the avenue's mouth, so you and the tree stand side by side (from the cottage
    // end the cottage's own trees, which never fade, would be in the way); for the far row, the near tree
    // in the same row steps aside as any tree in the way does
    const [x, z] = ORCHARD.trees[shakeView.i];
    const eye = ORCHARD.at(x * 0.55, z - 5.0), look = ORCHARD.at(x * 0.58, z);
    return { pos: surface(eye, 2.0), target: surface(look, 1.1), up: eye };
  }
  function orchardTap(id, arrived = false) {
    const [, what, k] = id.split(':');
    if (what === 'give') { const g = orchard.give(hatch.w.n, player.w.n, grown()); if (g === 'carry') { hatch.look = 1; hatch.carryT = 0; } else if (g) { hatch.mode = 'apple'; hatch.look = 1; } return; }
    if (what === 'apple') {
      const a = orchard.appleAt(+k); if (!a || a.state !== 'resting') return;
      if (arrived || near(a.n, 0.5)) orchard.takeApple(a); else walkTo(a.n, id, 0.4);
      return;
    }
    const spot = what === 'tree' ? orchard.shakeSpot(+k) : orchard.basketSpot();
    if (!arrived && !near(spot, 0.6)) { walkTo(spot, id, 0.25); return; }
    const faces = what === 'tree' ? orchard.trunks[+k] : ORCHARD.at(ORCHARD.basket[0], ORCHARD.basket[1]);
    turnToward(player.w, toward(player.w, faces), Math.PI);
    if (what === 'tree') { orchard.shake(+k); shakeView = { i: +k, until: visit.time + 3.2 }; cam.override = 'shake'; } else orchard.takeApple();
  }

  // ---------- looking closer (design 9, D-031) ----------
  // Look Closer is the app's own stage: the evening pauses while it is open (the app stops updating the
  // game), so here it only says whether the little one is there to be looked at.
  let feltAfter = 4;
  function openCloser() { return !!garden.hatched && !opening && !carry && !rest && !['waiting', 'waking', 'cushion', 'tucked', 'growing'].includes(hatch.mode); }
  function closeCloser() {}

  // ---------- the hill ----------
  const BIRDSONG_CAPPED = 'The cap is still on the lens. It isn’t dark enough yet.';
  function greetButton() { turnToward(player.w, toward(player.w, button.n), Math.PI); if (greetT <= 0) greetSide = [1, -1].reduce((a, b) => (room(b) > room(a) ? b : a)); button.hello(player.w.n); greetT = 4.2; }
  function faceBird() { turnToward(player.w, toward(player.w, birdsong.bird.n), Math.PI); }
  function lookThrough() {
    if (near(birdsong.lookSpot(), 0.35)) atEyepiece(); else walkTo(birdsong.lookSpot(), 'eyepiece', 0.22);
  }
  function atEyepiece() {
    turnToward(player.w, tangent(v.mul(HILL.frame.f, -1), player.w.n), Math.PI);
    birdsong.eyepiece();
  }

  // the one action the big button offers here, if any
  function action() {
    if (planting) return null;
    if (nestVisit.on) return nestVisit.phase === 'inside' ? { id: 'nest:out', label: BIRDSONG_NEST.leave } : null;
    if (opening) return opening.phase === 'egg' ? { id: 'egg', label: 'Warm the egg' } : null;
    if (quirkOpen() && (dist(player.w.n, hatch.w.n) < 3.2 || player.mode === 'sitting' && hatch.q.kind === 'stillness')) return { id: 'quirk', label: BOND.kinds[hatch.q.kind].respond };
    if (hatch.mode === 'cushion' && dist(player.w.n, CUSHION.n) < 2.8) return { id: 'tuck', label: 'Tuck it in' };
    if (hatch.mode === 'waiting' && visit.scene === 'cushion' && dist(player.w.n, CUSHION.n) < 3) return { id: 'wake', label: 'Wake it gently' };
    if (rest) return rest.c.phase === 'up' ? null : { id: 'rest:up', label: RESTING.buttons.up };
    if (carry) return carryAction();
    if (player.mode === 'sitting') return { id: 'stand', label: 'Stand up' };
    if (player.auto && !strolling()) return null;      // on the way somewhere. Just walking, you can stop for whatever you pass
    if (!angler.gone && near(seatPoint(angler.seat), 1.7)) return { id: 'angler', label: 'Talk' };
    if (player.mode === 'free' && !orchard.held && near(M.n, 3.65) && canPlant() && !near(benchEnd(nearEnd()), 0.85)) return { id: 'plant', label: 'Plant a seed' };
    if (byGardener(1.9) && gardener.free) return { id: 'gardener', label: 'Talk' };
    const b = birdsong.action(player.w.n); if (b) return b;
    const o = orchard.action(player.w.n, hatch.w.n); if (o) return grown() ? { ...o, label: budWord(o.label) } : o;
    if (byJuniper(1.9) && juniper.free) return { id: 'juniper', label: 'Talk' };
    if (frog.visible && near(at(D.lookSpot[0], D.lookSpot[1]), 1.1)) return { id: 'frog', label: 'Look at the frog' };
    if (near(benchFront(), 1.2)) return { id: 'bench', label: 'Sit' };
    if (player.mode === 'free' && near(benchEnd(nearEnd()), 1.3)) return { id: 'gardenbench', label: 'Sit' };
    if ((near(COTTAGE_DOOR, 1.5) || near(DOORWAY, 0.9)) && (rooms.open || visit.beenOut)) return { id: 'door', label: rooms.open ? 'Go inside' : 'Go in for the night' };
    return null;
  }
  function act(id) {
    if (id?.startsWith('play:')) return games?.respond(id);
    games?.stop(); if (strolling()) player.auto = null;
    if (id === 'nest:out') return nestVisit.leave();
    if (planting || nestVisit.on) return;
    if (id === 'rest:down') return lieDown();
    if (id === 'rest:up') return getUp();
    if (rest) return;
    if (id === 'carry:up') return liftUp();
    if (id === 'carry:down') return putDown();
    if (id === 'carry:home') return carryHome();
    if (carry && ['nest:in', 'plant', 'look', 'scope:look'].includes(id)) return void withArmsFull(id);
    if (id === 'nest:in') return goToNest();
    if (id === 'plant') return requestSeed();
    if (id === 'meet:done') return finishOpening();
    if (opening) { if (id === 'egg') warmEgg(); return; }
    if (id === 'stand') return standUp();
    if (id === 'quirk') return respondQuirk();
    if (id === 'tuck') return tuck();
    if (id === 'wake') return wake();
    if (id === 'sleep:morning') return sleepTillMorning();
    if (id === 'sleep:stay') { caption(GROWTH.stay); return; }
    if (id === 'grow:test') return growTest();
    if (id === 'quirk:test') { quirkTest = true; quirkNext = Math.min(quirkNext, visit.time + 3); return (garden.hatched?.quirks || []).find(q => !garden.bond.pages[q.kind])?.kind || null; }
    if (id === 'look') return lookAtFrog();
    if (id === 'later') return;
    if (id === 'scope:look') return birdsong.canLook() ? lookThrough() : undefined;
    if (id === 'scope:later') return birdsong.toChair();
    if (id.startsWith('chart:show:')) return emit('chart', { aspect: +id.slice(11) });
    if (id === 'button:closer') return !button.flying;
    if (id.startsWith('button:')) { if (dist(player.w.n, button.n) > 3.4) return; turnToward(player.w, toward(player.w, button.n), Math.PI); const s = button.ask(id.slice(7), player.w.n); if (s) greetT = s + 0.4; return; }
    if (id === 'closer:open') return openCloser();
    if (id === 'closer:preview') return !!garden.hatched && !opening;   // the founder's look at another family's budling: the little one needn't sit for it
    if (id === 'admire') return admire();
    if (id === 'sleep:night') return goInside();
    if (id === 'home') { if (opening) return; if (settled()) standUp(); tap('door'); return; }      // Go inside, in the bar, is a plain choice to go
    if (id === 'closer:close') return closeCloser();
    if (id.startsWith('gardener:')) return answerGardener(id.slice(9));
    if (id.startsWith('juniper:')) return answerJuniper(id.slice(8));
    if (id.startsWith('bird:')) return birdsong.answer(id.slice(5));
    if (id.startsWith('ask:')) return answer(id.slice(4));
    tap(id);
  }

  // ---------- the opening ----------
  function warmEgg() {
    // which seam faces the camera, in the egg's own space
    const o = opening.at(0), d = v.sub(cam.lastPose?.pos || surface(player.w.n, 1.5), o), up = opening.spot;
    const fwd = tangent(v.sub(player.w.n, opening.spot), up), right = v.cross(up, fwd);   // the egg's local x (basisQuat)
    if (opening.warm([v.dot(d, right), 0, v.dot(d, fwd)])) hatch.look = 0.6;
  }
  // it comes round to the player's camera side, so the meeting is in view
  const meetPoint = () => v.norm(v.add(player.w.n, v.add(v.mul(cam.openF, 0.45 / RADIUS), v.mul(v.cross(cam.openF, player.w.n), 0.5 / RADIUS))));
  function updateOpening(dt) {
    visit.time += dt;
    const sky = skyAt(visit.hour), o = opening.update(dt);
    frame.eggChange = egg.pose(o.egg.open, o.egg.seam);
    frame.opening = o;
    player.clip = player.waveUntil > visit.time ? 'Greeting' : 'Idle'; player.rate = 1; player.loop = true;
    if (o.phase === 'out') turnToward(player.w, toward(player.w, hatch.w.n), dt * 2.5);
    // the hatchling: in the lotus, then out to meet the player with two little hops
    const h = hatch;
    h.squish = Math.max(0, h.squish - dt * 2.2);
    if (o.phase === 'burst') h.lift = 0.05 * o.creature;
    if (o.phase === 'out') {
      h.meetT = (h.meetT || 0) + dt;
      const t = h.meetT, from = opening.spot, to = meetPoint();
      if (t < 0.9) { h.w.f = rotate(tangent(v.sub(to, from), from), from, Math.sin(t * 7) * 0.6 * (1 - t / 0.9)); }   // a look round
      else if (t < 2.1) {
        const k = (t - 0.9) / 1.2, hop = (k * 2) % 1;
        h.w.n = v.norm(v.add(v.mul(from, 1 - smooth(k)), v.mul(to, smooth(k))));
        h.w.f = tangent(v.sub(player.w.n, h.w.n), h.w.n);
        h.lift = Math.sin(hop * Math.PI) * 0.16; if (hop < 0.08) h.squish = 0.25;
        if (!h.hopSound || k - h.hopSound > 0.45) { h.hopSound = k; emit('sound', { name: 'hop' }); }
      } else {
        h.lift = 0; h.w.f = tangent(v.sub(player.w.n, h.w.n), h.w.n);
        if (!h.met) {
          h.met = true; h.squish = 1; h.earT = [0.45, 0.45];
          emit('sound', { name: 'trill' }); player.waveUntil = visit.time + 2;
          emit('meet', { name: kin.name, delay: 0.5 });
        }
      }
    }
    for (let i = 0; i < 2; i++) h.earT[i] = Math.max(0, h.earT[i] - dt);
    hatch.speed = 0;
    // the camera: behind the player's shoulder, looking past them at the egg, tilted up to the stars while they fall
    const n = player.w.n, f = cam.openF, side = v.cross(f, n), sh = o.starHeight || 0, mid = v.norm(v.add(n, v.mul(f, 1.2 / RADIUS)));
    // once they have met, it eases in and down, so the two of them sit above the card
    const k = smooth(clamp(((hatch.meetT || 0) - 2.1) / 1.4, 0, 1)), aim = v.norm(v.lerp(mid, hatch.w.n, k * 0.6));
    const pose = { pos: v.add(surface(n, OPENING_VIEW.up - 0.8 * k + Math.min(1.2, sh * 0.14)), v.add(v.mul(side, OPENING_VIEW.side - 0.5 * k), v.mul(f, -OPENING_VIEW.back + 0.9 * k))),
      target: surface(aim, 0.5 + sh * 0.6 - 0.45 * k), up: n };
    cam.lastPose = pose;
    frame.treesChanged = stepFades(frame.trees, treesInTheWay(n, pose.pos, [surface(n, 1), opening.at(0.3)]), dt, reducedMotion);
    buildFrame(sky, pose);
    frame.hatchling.hidden = o.creature < 0.01;
    frame.hatchling.scale = frame.hatchling.scale.map(x => x * Math.max(0.001, o.creature));
    return frame;
  }
  function finishOpening() {
    if (!opening) return;
    garden.hatched = { at: new Date(now + visit.time * 1000).toISOString(), name: kin.name, family: kin.family, element: kin.element, elements: kin.elements, colours: kin.colours, shownAs: kin.family, felt: true,
      profile: { ...profileOf(traits(garden.charts)), family: kin.family }, quirks: quirksOf(garden.charts) };
    opening = null; frame.opening = null; frame.hatchling.hidden = false; visit.opening = false; visit.hatchedTonight = true;
    hatch.mode = 'follow'; hatch.lift = 0; quirkNext = visit.time + 40;
    cam.heading = rotate(player.w.f, player.w.n, -0.38);
    emit('save');
    hint('start', 1.5);
  }

  // ---------- per-frame update ----------
  function update(dt, input, framed = false, transition = false) {
    const before = player.w.n;
    dt = Math.min(dt, 0.1);
    if (opening) return updateOpening(dt);
    visit.time += dt;
    if (garden.hatched) garden.bond.together = (garden.bond.together || 0) + dt;   // time in its company, for the Bond Book's pace
    // a hatchling that hatched before its family's model was in the game shows its own felt now (D-024)
    const H = garden.hatched;
    // it waits until the little one is awake and beside you, after any return scene's own line
    const close = visit.time > feltAfter && ['follow', 'bench', 'garden'].includes(hatch.mode) && dist(hatch.w.n, player.w.n) < 2.5;
    if (H && H.shownAs !== H.family && close) {
      if (H.family !== 'bunny') { caption(HATCHLING.becomes(H.name, H.family)); feltAfter = visit.time + 9; }
      H.shownAs = H.family; emit('save');
    } else if (H && !H.felt && garden.charts && close) {
      // and, once, one that hatched before the charts coloured its felt (D-025)
      caption(HATCHLING.felt(H.name)); H.felt = true; emit('save');
    }
    const rate = EVENING.rate * (player.mode === 'sitting' ? EVENING.sittingRate : 1);
    // the morning after a bedtime-to-morning holds while it wakes, then the day goes by into the evening
    if (visit.dayAt != null && visit.time > visit.dayAt) { if (!visit.saidDay) { visit.saidDay = true; caption(GROWTH.day); } visit.morning = Math.max(0, visit.morning - dt / 10); }
    if (visit.morning <= 0) visit.hour = Math.min(EVENING.hold, visit.hour + rate * dt);
    visit.blanket += ((visit.blanketTo || 0) - visit.blanket) * Math.min(1, dt * 3);
    // Juniper's unseen boundary plus the previous drawn frame, a camera hold
    // and the dock's own commitments. Culling alone never means he left.
    angler.inView = !!input?.dockInView;
    schedule(!angler.inView && dist(player.w.n, PLACES.dock) > 14 && cam.view !== 'planet' && !frame.angler.show &&
      !input?.photo && !cam.tripod && held?.id !== 'angler' && teller() !== 'angler' &&
      player.auto?.then !== 'talk' && (!settled() || player.perch) && hatch.mode !== 'bench' && !angler.shift);
    if (!angler.fishing) rodSeen = null;
    weather.update(dt, visit.hour, heldNest ? !!MOMENTS[birdsong.home]?.weather : null);      // it clears as she comes out
    if (weather.wet && !visit.saidWet && weather.falling && visit.time > 14) { visit.saidWet = true; caption(WEATHER[season === 'winter' ? 'snow' : 'rain']); }
    if (visit.saidWet && !weather.falling && !visit.saidDry) { visit.saidDry = true; caption(WEATHER[season === 'winter' ? 'snowOver' : 'rainOver']); }
    const sky = inWeather(mixSky(skyAt(visit.hour), MORNING, smooth(visit.morning)), smooth(weather.damp), season === 'winter');

    // the frog sits on the lily from dusk, croaking now and then
    const wasVisible = frog.visible;
    frog.visible = frogTime(visit.hour) || !!heldFrog;
    if (frog.visible) {
      hopAbout(dt);
      frog.croakT += dt;
      if (frog.croakT > frog.nextCroak && frog.away < 0 && heldFrog !== 'still') {
        frog.croakT = 0; frog.nextCroak = heldFrog === 'croak' ? 2.5 : 6 + rand() * 5; sing();
        const close = dist(player.w.n, PLACES.dock) < 6;
        if (dist(hatch.w.n, lilyN) < 5 && !(visit.time - hatch.croakAt < 45)) hatch.croakAt = visit.time;   // it jumps, once in a while
        emit('sound', { name: 'croak', gain: close ? 1 : 0.35 });
        if (!frog.heardThisVisit && close) { frog.heardThisVisit = true; caption(FROG.croak); }
      }
    }
    if (!wasVisible && frog.visible) frog.nextCroak = 1.5;
    frog.puff = Math.max(0, frog.puff - dt * 1.6);
    frog.ripples = frog.ripples.map(r => r + dt).filter(r => r < 2.2);

    // ---- player movement ----
    let ix = onCard ? 0 : input.x || 0, iy = onCard ? 0 : input.y || 0;
    let mag = Math.min(1, Math.hypot(ix, iy)), dir = null;
    if (mag > 0.15 && player.auto || input.photo && strolling()) player.auto = null;      // the stick takes over, and nobody wanders off while you're choosing a picture
    if (mag > 0.15 && settled()) { lookRound(); push.x -= ix * SEAT.stick[0] * dt; push.y -= iy * SEAT.stick[1] * dt; }      // sitting down, the stick turns the view
    if (rest && mag > 0.15) getUp();
    if (carry?.meet && mag > 0.15) putBack();      // you've walked off: it was only coming to be picked up
    if (rest) { player.auto = null; mag = 0; } else if (carry && (carry.c.phase !== 'held' || carry.turn)) { player.auto = null; mag = 0; } else if (planting) { stepSeed(dt); mag = 0; } else if (nestVisit.on) { stepNest(dt, mag > 0.15); mag = 0; } else if (player.perch) { stepPerch(dt); if (player.mode === 'sitting') visit.sitTime += dt; mag = 0;
    } else if (player.mode === 'sitting' || player.mode === 'standing') {
      player.seatT = Math.min(1, player.seatT + dt / 0.45);
      const t = smooth(player.seatT);
      player.w.n = v.norm(v.lerp(player.from, player.to, t));
      turnToward(player.w, player.mode === 'sitting' ? facePond(player.w.n) : player.w.f, dt * 8);
      if (player.mode === 'sitting') visit.sitTime += dt;
      if (player.mode === 'standing' && player.seatT >= 1) player.mode = 'free';
      mag = 0;
    } else if (player.auto) {
      const a = player.auto; if (a.then === 'carry') a.point = hatch.w.n;      // it may be on its way to you too
      const d = dist(player.w.n, a.point);
      if (d < a.arrive || (a.then?.startsWith('plant:') && d < 0.86 && dist(a.point, gardener.at().n) < 0.7)) {
        player.auto = null; player.speed = 0;
        if (a.then?.startsWith('plant:')) kneel(+a.then.slice(6)); else if (a.then === 'talk') talk(); else if (a.then === 'inspect') inspectFrog(); else if (a.then === 'sitdown') sitDown(); else if (a.then === 'gardenseat') climbUp();
        else if (a.then === 'pet') pet(); else if (a.then === 'inside') goIn(); else if (a.then === 'carry') liftUp(); else if (a.then === 'carryhome') homeNow(a.route); else if (a.then === 'doorstep') walkTo(DOORWAY, 'inside', 0.5); else if (a.then === 'quirk') respondQuirk(); else if (a.then === 'tuck') tuck();
        else if (a.then === 'birdsong') { faceBird(); birdsong.talk(); } else if (a.then === 'eyepiece') atEyepiece(); else if (a.then === 'button') greetButton(); else if (a.then === 'gardener') { if (byGardener(2.4)) talkGardener(); } else if (a.then === 'juniper') { if (byJuniper(2.4)) talkJuniper(); }
        else if (a.then?.startsWith('orchard:')) orchardTap(a.then, true); else if (a.then?.startsWith('waymark:')) readWaymark(a.then);
      } else {
        // the jetty is reached from its land end (two waypoints); elsewhere head straight for the
        // point, and if the pond or the bench is in the way and no progress is made, veer round it
        if (a.way === undefined) {
          const foot = at(D.jetty.x, D.jetty.from + 0.5), entry = at(D.jetty.x, D.jetty.from - 0.25);
          const on = onWalkway(player.w.n), there = onWalkway(a.point);
          a.way = on === there ? [] : on ? [entry, foot] : [foot, entry];
          if (a.then === 'ground') { const from = on && !there ? foot : player.w.n, to = there && !on ? foot : a.point, round = on && there || openWay(from, to) ? [] : roundIt(from, to, 20); a.way = on ? [...a.way, ...round] : [...round, ...a.way]; }      // round the house, not into it
        }
        while (a.way.length && dist(player.w.n, a.way[0]) < 0.22) { a.way.shift(); a.best = Infinity; a.stall = 0; a.veer = 0; }
        const goal = a.way[0] || a.point, gd = dist(player.w.n, goal);
        const careful = onWalkway(player.w.n) || a.way.length > 0;
        if (gd < (a.best ?? Infinity) - 0.02) { a.best = gd; a.stall = 0; }
        else if ((a.stall = (a.stall || 0) + dt) > 0.4 && !(a.veer > 0) && !careful) { a.veer = carry ? 1.9 : 0.9; a.side = a.side ? -a.side : 1; }
        dir = toward(player.w, goal);
        if (a.veer > 0) { a.veer -= dt; dir = rotate(dir, player.w.n, 1.2 * a.side); if (a.veer <= 0) { a.stall = 0; a.best = gd; a.tries = (a.tries || 0) + 1; } }
        if ((carry?.home || a.then === 'ground') && (a.tries > 0 || a.stall > 1) && (a.found || 0) < 4) { a.found = (a.found || 0) + 1; const way = roundIt(player.w.n, a.point); if (way.length) { a.way = way; a.best = Infinity; a.stall = a.veer = a.tries = 0; } }      // something big in the way home
        if (a.tries > 6 || a.stall > 2.5) player.auto = null; // truly blocked: stop rather than push forever
        mag = d > 2.5 ? 1 : 0.7;
      }
    } else if (input.dir && !onCard && !rest) { dir = tangent(input.dir, player.w.n); mag = 1;
    } else if (mag > 0.15) {
      const h = tangent(cam.tripod?.pos ? v.sub(cam.tripod.target, cam.tripod.pos) : cam.heading, player.w.n), right = v.cross(h, player.w.n);
      dir = v.norm(v.add(v.mul(h, iy), v.mul(right, ix)));
    }
    if (dir) {
      if (cam.view === 'closer' || cam.view === 'look') cam.view = 'wander';
      if (['frog', 'shake', 'admire', 'cushion', 'measure', 'talk', 'button', 'hollow', 'waymark'].includes(cam.override)) cam.override = null;
      birdsong.hush(); angler.toldUntil = -1; gardenerTold = juniperTold = -1; greetT = 0;
      player.tucking = false;
      turnToward(player.w, dir, dt * (carry ? 3.6 : 7));
      if (carry) player.gait = 'Walk'; else if (player.gait === 'Walk' && mag >= JOG_ON) player.gait = 'Jog'; else if (player.gait === 'Jog' && mag < JOG_OFF) player.gait = 'Walk';
      const target = (carry ? GENTLE * clamp(v.dot(dir, player.w.f) * 1.4, 0.3, 1) : player.gait === 'Jog' ? JOG_SPEED : WALK_SPEED) * mag;
      player.speed += (target - player.speed) * Math.min(1, dt * 10);
      walk(player.w, player.w.f, player.speed * dt);
      cam.heading = tangent(cam.heading, player.w.n);
      // walk on a moment and it drifts round behind you. Not while it's holding someone, and hardly at all when you're coming toward it, or it would spin
      cam.walked = Math.min(9, (cam.walked || 0) + dt); const behind = signedAngle(cam.heading, player.w.f, player.w.n);
      if (!held) cam.heading = rotate(cam.heading, player.w.n, Math.sin(behind) * dt * STEADY.drift * mag * smooth(clamp((cam.walked - STEADY.rest) / 0.8, 0, 1)));
      if (player.gait === 'Jog') setPlayerClip('Jog', Math.max(0.5, player.speed / JOG_SPEED));
      else setPlayerClip('Walk', WALK_RATE * Math.max(0.5, player.speed / WALK_SPEED));
    } else if (player.mode === 'free') { player.speed = 0; cam.walked = 0; player.gait = 'Walk'; if (visit.time >= (player.waveUntil || 0)) setPlayerClip('Idle'); }
    stepSpot(dt);
    if (!visit.beenOut && dist(player.w.n, COTTAGE_DOOR) > 6) visit.beenOut = true;
    const lift = groundLift(player.w.n);
    if (!player.perch && !planting && !nestVisit.on) player.lift += (lift - player.lift) * Math.min(1, dt * 12);

    // ---- the Angler makes room when the hatchling comes near ----
    const nearBench = dist(player.w.n, at(D.bench.x, D.bench.z)) < 3.4;
    // close enough to see it happen: the Angler shifts along once the player is nearly at the bench
    if (!angler.gone && !angler.madeRoom && visit.time > 1 && dist(player.w.n, at(D.bench.x, D.bench.z)) < 2.4) makeRoom();
    if (angler.shift) {
      const t = scoot(angler.room);
      angler.seat = [angler.shift.from[0] + (angler.shift.to[0] - angler.shift.from[0]) * t, angler.shift.from[1]];
      if (angler.room >= ROOM.free) angler.shift = null;
    }
    if (angler.room != null) angler.room += dt;
    if (angler.room == null || angler.room >= ROOM.seconds) angler.heed = onCard === 'angler' ? (angler.away ? 0 : Math.max(1, angler.heed)) : Math.max(0, angler.heed - dt);   // spoken to while he's shifting along, he looks round once he's settled
    angler.talk = Math.max(0, angler.talk - dt);
    angler.bob += dt; angler.lap = angler.heed > 0 || angler.room < ROOM.seconds && angler.room != null ? 0 : angler.lap + dt;      // he picks it up again from the beginning
    angler.tip = angler.activity === 'snag' ? 0.2 + Math.sin(angler.bob * 2.3) * 0.05 : Math.sin(angler.bob * 0.7) * 0.04 + (Math.sin(angler.bob * 0.23) > 0.92 ? 0.12 : 0);
    if (angler.lift != null && (angler.lift += dt) >= LIFT) angler.lift = null;
    if (angler.fishing && angler.lift == null && (angler.kick === 1 || Math.sin(angler.bob * 0.23) > 0.995)) angler.lift = 0;
    angler.kick = Math.max(0, (angler.kick || 0) - dt * 2.5); angler.tip += Math.sin(angler.kick * Math.PI) * 0.14;
    if (angler.activity === 'snag' && nearBench && angler.madeRoom && !angler.shift) {
      angler.snagT += dt;
      if (!visit.snagSeen && angler.snagT > 2.5) { visit.snagSeen = true; hatch.snagAt = visit.time; caption(ANGLER.snag.seen); }
      if (angler.snagT > 16) { angler.activity = 'pause'; caption(ANGLER.snag.freed); }
    } else if (angler.fishing && angler.activity === 'pause' && returning && nearBench) {
      angler.pauseT += dt;
      if (!visit.sawKnee && angler.pauseT > 3) { visit.sawKnee = true; caption(ANGLER.knee); }
    }
    if (nearBench && !angler.gone) {
      if (visit.nearDockSince < 0) visit.nearDockSince = visit.time;
      if (!visit.metAngler && visit.time - visit.nearDockSince > 5) hint('tap');
      if (angler.fishing && !visit.ambientShown && visit.time - visit.nearDockSince > 9 && !visit.metAngler) { visit.ambientShown = true; const i = garden.visits % ANGLER.ambient.length; if (i === 0) emit('remark', { who: 'angler', text: ANGLER.ambient[0] }); else caption(ANGLER.ambient[i]); }
      if (garden.journal.pondFrog && !visit.satTogether && player.mode === 'free') hint('sit');
    } else visit.nearDockSince = -1;
    if (visit.sitTime > 25 || (visit.hour > 19.7 && visit.metAngler)) hint('home');

    stepGardener(dt); stepJuniper(dt);
    // ---- the hill: Mrs. Birdsong's evening, and the lamp that draws you up once the frog is found ----
    hill = birdsong.update(dt, { playerN: player.w.n, playerIdle: player.mode === 'free' && !player.auto && player.speed < 0.05 });
    if (!birdsong.home) button.update(dt, { act: birdsong.frame().birdsong.act });
    if (garden.journal.pondFrog && frogTime(visit.hour) && !garden.hints.includes('hill') && !birdsong.night.metBirdsong && dist(player.w.n, PLACES.hill) > 6 && !growthPending() && visit.sleepyAt == null) {
      visit.hillAfter = visit.hillAfter ?? visit.time + (visit.frogFoundThisVisit ? 7 : 2);
      if (visit.time > visit.hillAfter && player.mode !== 'sitting' && !player.auto) { hint('hill'); if (hatch.mode === 'follow' && !trial) { hatch.mode = 'lead'; hatch.leadT = 0; } }
    }

    // ---- the orchard ----
    const byOrchard = dist(player.w.n, PLACES.orchard) < 5;
    orchard.update(dt, { playerN: player.w.n, hour: visit.hour, near: byOrchard });
    if (byOrchard && dist(player.w.n, PLACES.orchard) < 3.5 && player.mode === 'free') hint('orchard');

    // ---- the hatchling ----
    claimed = false;
    updateHatchling(dt, nearBench, before, framed, transition);
    if (!claimed) { outing = null; if (trial && !['done', 'blocked'].includes(trial.state)) trial.state = 'busy'; }
    nose = outing ? outing.interest || 0 : Math.max(0, nose - dt * 5);
    laid = outing ? outing.rest || 0 : Math.max(0, laid - dt * 2.6);
    const wasLying = lying; lying = !!outing?.down;
    if (outing?.up > 0 || wasLying && !lying && outing?.moment?.phase !== 'rise') hurryUntil = visit.time + 0.8;

    // ---- camera ----
    turnBy(dt); stepHold(dt);
    const goal = VIEWS[cam.view], k = Math.min(1, dt * 3.5);
    for (const key of ['distance', 'pitch', 'lift']) cam[key] += (goal[key] - cam[key]) * k;
    if (cam.view === 'closer') { const front = v.mul(player.w.f, -1), h = tangent(cam.heading, player.w.n); cam.heading = rotate(h, player.w.n, signedAngle(h, front, player.w.n) * k); }
    if (cam.view === 'look') { const lily = at(D.lily[0], D.lily[1]), h = tangent(cam.heading, player.w.n); cam.heading = rotate(h, player.w.n, signedAngle(h, toward(player.w, lily), player.w.n) * k); }
    // a habit starting: turn, gently, to look past you at the little one (walking takes the camera back)
    if (dir) cam.aimUntil = 0;
    // side-on to the two of you, so neither hides the other; whichever side is the shorter turn
    if (cam.aimUntil > visit.time && !cam.override && !held && dist(player.w.n, hatch.w.n) > 0.4) {
      const h = tangent(cam.heading, player.w.n), to = toward(player.w, hatch.w.n);
      const sides = [1.15, -1.15].map(a => signedAngle(h, rotate(to, player.w.n, a), player.w.n)), turn = Math.abs(sides[0]) < Math.abs(sides[1]) ? sides[0] : sides[1];
      cam.heading = rotate(h, player.w.n, turn * Math.min(1, dt * 2.2));
    }
    if (cam.override === 'shake' && visit.time > shakeView.until) cam.override = null;
    if (cam.override === 'waymark' && visit.time > reading.until) cam.override = null;
    if (cam.override === 'frog' && settled() && visit.time > frogUntil) lookRound();
    if (player.perch && player.mode === 'sitting' && !cam.override) cam.override = 'garden';      // back to the flowers, after a look at something else
    // someone talking: round to one side of them, their face above the speech card and you off to the other side (D-089)
    if (greetT > 0) greetT -= dt;
    const greeting = greetT > 0 && player.mode === 'free' && !player.auto && cam.view === 'wander' && !button.flying;
    if (greeting && !teller() && !cam.override) cam.override = 'button'; else if (!greeting && cam.override === 'button') cam.override = null;
    const told = teller(), telling = told && ['free', 'sitting'].includes(player.mode) && !player.auto && cam.view === 'wander' && dist(player.w.n, speaker(told).n) < 4;
    if (telling && (cam.override !== 'talk' || talk0.who !== told)) { if (cam.blend > 0.3) slide(); cam.override = 'talk'; talk0 = { who: told, side: null, far: player.mode === 'sitting' ? 4.5 : undefined }; }
    else if (!telling && cam.override === 'talk') { cam.override = player.mode === 'sitting' ? player.perch ? 'garden' : 'bench' : null; if (cam.override) slide(); }
    cam.blend += ((cam.override ? 1 : 0) - cam.blend) * Math.min(1, dt * (reducedMotion ? 6 : cam.held === 'shake' ? 3.2 : 1.6));
    beside(dt);
    const pose = frameCamera(dt);
    fadeTrees(pose, dt, telling, told);
    buildFrame(sky, pose);
    return frame;
  }
  function frameCamera(dt) {
    const follow = held?.on ? heldPose() : cameraPose({ n: player.w.n, f: player.w.f }, cam);
    let pose = games?.current?.view || follow;
    if (cam.blend > 0.001) {
      if (cam.override) cam.held = cam.override;
      const b = cam.held === 'rest' ? restPose() : cam.held === 'plant' ? plantingView : cam.held === 'nest' ? NEST_VIEW : cam.held === 'frog' ? frogPose() : cam.held === 'shake' ? shakePose() : cam.held === 'waymark' ? waymarkPose() : cam.held === 'admire' ? admirePose() : cam.held === 'cushion' ? cushionPose() : cam.held === 'measure' ? measurePose() : cam.held === 'talk' ? speechPose() : cam.held === 'button' ? buttonPose() : cam.held === 'hollow' ? hollowPose() : cam.held === 'garden' ? gardenPose() : cam.held === 'lift' ? liftPose() : benchPose(), t = smooth(cam.blend);
      pose = { pos: v.lerp(follow.pos, b.pos, t), target: v.lerp(follow.target, b.target, t), up: v.norm(v.lerp(follow.up, b.up, t)) };
    }
    // from one held view to another, as from the bench to a face: glide, or with reduced motion go almost at once
    if (glide) { const t = smooth(Math.min(1, glide.t += dt / (reducedMotion ? 0.15 : 0.9))); if (t >= 1) glide = null; else pose = { pos: v.lerp(glide.from.pos, pose.pos, t), target: v.lerp(glide.from.target, pose.target, t), up: v.norm(v.lerp(glide.from.up, pose.up, t)) }; }
    cam.lastPose = pose;
    return drawIn(pose, dt);
  }
  function fadeTrees(pose, dt, telling, told) {
    // trees step aside: anything you walk into, or that hides you or the little one, fades (D-017)
    const seen = cam.view === 'planet' ? [] : [surface(player.w.n, player.lift + 1.0)];
    if (seen.length && dist(hatch.w.n, player.w.n) < 6 && !(hatch.mode === 'hollow' && hatch.hollowT)) seen.push(surface(hatch.w.n, 0.3));
    if (nestVisit.on) seen.push(surface(fromDoor(2.3), 1.2));
    const shaken = cam.held === 'shake' && cam.blend > 0.15 ? TREES.findIndex(t => t.n === ORCHARD.treeInfo?.[shakeView.i]?.n) : -1;
    if (held && seen.length) seen.push(held.face);
    if (settled() && seen.length) seen.push(...sitters());
    if (telling) seen.push(surface(speaker(told).n, speaker(told).eye));   // and whoever is talking
    if (shaken >= 0 && seen.length) seen.push(surface(TREES[shaken].n, TREES[shaken].crown));   // and whatever hides the tree itself
    const hidden = treesInTheWay(player.w.n, pose.pos, seen);
    if (rest && !rest.meet) for (const i of rest.open ||= openSky()) hidden.add(i);
    hidden.delete(shaken);
    const game = games?.current;
    if (game?.tree != null && !treesInTheWay(player.w.n,pose.pos,seen.slice(0,1)).has(game.tree)) hidden.delete(game.tree);
    frame.treesChanged = stepFades(frame.trees, hidden, dt, reducedMotion);
  }

  // The everyday lens (D-138): narrower, from further back, so whoever you're looking at stays the size they were and the garden behind them
  // comes up close, as it does in a photograph of something small. Where a wall's in the way it stays as wide as it needs to. Trees don't
  // count, since they step aside: minding them made it pull in and out all the way down a path. A view that's held still does keep out of them. Reading
  // a sign keeps the old lens, because further back your own head's in the way
  const leaves = p => TREES.some(t => v.len(v.sub(p, v.mul(t.n, RADIUS + t.crown))) < t.reach + 1.3);
  function drawIn(pose, dt) {
    const want = cam.view === 'planet' || cam.override === 'waymark' ? 0 : [1, 0.75, 0.5, 0.25].find(k => { const p = everyday(pose, k).pos; return !inTheWay(p) && !(cam.override && TREES.some(t => dist(v.norm(p), t.n) < t.reach * 0.9)); }) || 0;
    cam.near += (want - cam.near) * Math.min(1, dt * (want < cam.near ? 6 : 0.9)); return everyday(pose, cam.near);
  }
  // stood still with the little one to one side of you, the picture makes room for it, slowly. Walking off lets it go again
  function beside(dt) {
    const still = player.speed < 0.05 && player.mode === 'free' && !player.auto && cam.view === 'wander' && !cam.override && !held, by = v.sub(surface(hatch.w.n, 0), surface(player.w.n, 0)), off = v.sub(by, v.mul(player.w.n, v.dot(by, player.w.n))), side = v.norm(v.cross(tangent(cam.heading, player.w.n), player.w.n));
    const want = still && v.len(off) < 2.6 && !leaves(cam.lastPose?.pos || player.w.n) ? Math.max(-0.42, Math.min(0.42, v.dot(off, side) * 0.5)) : 0; cam.aside += (want - cam.aside) * Math.min(1, dt * (still ? 1.1 : 1.6)); cam.shift = Math.abs(cam.aside) < 0.002 ? null : v.mul(side, cam.aside);
  }

  // the three of them on the bench, seen from behind, with the pond and the lily beyond
  // whoever is talking, from their front and to one side (core/speech.js). The side is settled as they begin and kept
  let talk0 = { who: '', side: null }, glide = null;
  // the orchard's signpost has long boards, and it stands between Juniper and the hill: keep it out from between them and the camera too
  const pastTheSign = (eye, n) => Math.min(...WAYMARKS.filter(w => w.at === 'orchard').flatMap(w => [0, 0.25, 0.5, 0.75].map(k => dist(v.norm(v.lerp(eye, n, k)), w.n) - 0.25)));
  function speechPose() {
    const w = speaker(talk0.who), posts = talk0.who === 'birdsong' ? [HILL.at(...HILL.telescope)] : talk0.who === 'juniper' ? [...orchard.trunks, ORCHARD.at(...ORCHARD.basket)] : [at(D.lantern[0], D.lantern[1])];
    if (talk0.side == null) talk0.side = talkSide(w, player.w.n, { far: talk0.far, clear: talk0.who === 'gardener' ? () => 9 : n => Math.min(...posts.map(p => dist(n, p)), ...(talk0.who === 'juniper' ? [pastTheSign(n, w.n)] : [])) });
    return talkPose(w, talk0.side, player.w.n, talk0.far);
  }
  // saying hello to Button: round to one side of you, low and near, so your own head isn't in the way
  let greetT = 0, greetSide = 1;
  function buttonPose() {
    const c = button.target().centre, n = v.norm(c), low = button.st.at === 'pebble';
    return { pos: v.add(c, v.add(v.mul(greetWay(greetSide), low ? 1.75 : 1.9), v.mul(n, low ? 0.85 : 0.42))), target: v.sub(c, v.mul(n, low ? 0.12 : 0.34)), up: n };
  }
  function greetWay(s) { const n = button.n, to = tangent(v.sub(player.w.n, n), n); return v.norm(v.add(v.mul(to, 0.70), v.mul(v.cross(n, to), 0.72 * s))); }
  // which side has the clearer view of him: away from the little one, and not through Mrs. Birdsong
  function room(s) { const n = button.n, w = greetWay(s), clear = q => Math.min(...[0.5, 1, 1.6].map(d => dist(v.norm(v.add(n, v.mul(w, d / RADIUS))), q))); return Math.min(clear(hatch.w.n), button.st.at === 'hat' ? 9 : clear(birdsong.bird.n)); }
  const benchOpens = { pos: place(D.frame, -0.72, 3.1, 5.3), target: place(D.frame, -0.75, 0.2, -0.6), up: at(-0.6, 0.6) };
  const benchPose = () => seatPose(benchOpens, seatMiddle(), seat);

  // ---------- keeping hold of someone, and looking round from a seat (build plan 2.4, hold.js) ----------
  let held = null, seat = seated(), frogUntil = 0, rodSeen = null;      // rodSeen: where the Angler's own rod is drawn, once they're the ones holding it
  const PEOPLE = ['angler', 'gardener', 'juniper', 'birdsong'], holdable = id => PEOPLE.includes(id) || ['hatchling', 'button', 'telescope'].includes(id);
  /** Whoever or whatever this is, for the camera: where they stand (feet), their middle (aim), their face, how far off suits them (base) and how wide their ring is. null: not there now */
  function subject(id) {
    if (PEOPLE.includes(id)) {
      if (id === 'angler' && angler.gone || id === 'juniper' && juniper.gone || id === 'birdsong' && birdsong.home) return null;
      const { n, eye } = speaker(id); return { feet: surface(n, groundLift(n)), aim: surface(n, eye - 0.32), face: surface(n, eye), base: 3.9, ring: 0.4 };
    }
    if (id === 'hatchling') { if (hatch.mode === 'waiting') return null; const k = STAGE_SCALE[stageOf(garden.hatched)], n = hatch.w.n; return { feet: surface(n, hatch.lift), aim: surface(n, hatch.lift + 0.26 * k), face: surface(n, hatch.lift + 0.38 * k), base: 3.1, ring: 0.36 * k }; }
    if (id === 'button') { if (birdsong.home) return null; const c = button.target().centre; return { feet: v.sub(c, v.mul(v.norm(c), 0.12)), aim: c, face: c, base: 2.3, ring: button.flying || button.st.at === 'hat' ? 0 : 0.2 }; }
    if (id === 'telescope') { const n = HILL.at(...HILL.telescope); return { feet: surface(n, groundLift(n)), aim: surface(n, 1.15), face: surface(n, HILL.pivot), base: 4, ring: 0.62 }; }
    const s = M.spot(SPOTS.plots[Number(id.slice(5))]), up = v.norm(s.pos); return { feet: s.pos, aim: v.add(s.pos, v.mul(up, 0.28)), face: v.add(s.pos, v.mul(up, 0.4)), base: 2.4, ring: 0.17 };
  }
  function takeHold(id) {
    const s = subject(id); if (!s || held?.id === id) return; if (cam.view !== 'wander') cam.view = 'wander';
    if (held?.on) slide(); held = { id, on: false, from: dist(player.w.n, v.norm(s.feet)), wait: 0, round: 0, step: false, ...s };
  }
  /** The ring to draw, if there's one */
  const ring = () => (held?.ring && !cam.tripod && cam.view !== 'planet' ? { id: held.id, pos: held.feet, size: held.ring } : null);
  function letGo() { if (!held) return; if (held.on) slide(); held = null; }
  /** The next view starts from what's on the screen now, and goes to its place from there */
  function slide() { if (cam.lastPose) glide = { from: cam.lastPose, t: 0 }; }
  /** The view goes on facing the way the picture was, whatever was holding it */
  function facingOn() { const p = cam.lastPose; if (p) cam.heading = tangent(v.sub(p.target, p.pos), player.w.n); }
  const post = (n, low, high, r) => ({ a: surface(n, low), b: surface(n, high), r });
  // what might stand between you and whoever's held: you, the little one, and the furniture round them. Trees step aside by themselves
  function around(id) {
    const L = [post(player.w.n, player.lift + 0.15, player.lift + 1.2, 0.3)]; if (id !== 'hatchling' && hatch.mode !== 'waiting') L.push(post(hatch.w.n, hatch.lift + 0.1, hatch.lift + 0.45, 0.2));
    if (id === 'angler' || id === 'hatchling') L.push(post(at(D.lantern[0], D.lantern[1]), 0, D.lantern[2], 0.09));
    if (dist(player.w.n, PLACES.hill) < 11) {
      if (id !== 'telescope') { const n = HILL.at(...HILL.telescope); L.push(post(n, 0, HILL.pivot, 0.14)); } L.push(post(HILL.at(HILL.lamp[0], HILL.lamp[1]), 0, HILL.lamp[2], 0.09));
      if (id !== 'birdsong' && !birdsong.home) L.push(post(birdsong.bird.n, 0.15, id === 'button' && button.st.at === 'hat' ? 1.0 : 1.3, 0.28));
      for (const c of [HILL.chair, HILL.otherChair]) if (!(id === 'button' && button.st.at === 'chair')) L.push(post(HILL.at(c[0], c[1] + 0.28), 0, 0.72, 0.2));
    }
    for (const w of WAYMARKS) if (dist(w.n, player.w.n) < 9) { L.push(post(w.n, 0, w.kind === 'sign' ? 2.1 : 1.1, 0.1)); if (w.kind === 'sign') L.push(post(w.n, 0.95, 1.7, 0.5)); }
    if (id === 'juniper') for (const n of orchard.trunks) L.push(post(n, 0, 1.6, 0.2));
    return L;
  }
  const heldPose = () => { const w = VIEWS.wander; return holdPose({ aim: held.aim, base: held.base }, surface(player.w.n, player.lift + 0.75), { heading: cam.heading, pitch: cam.pitch, zoom: clamp(w.distance / 4.2, 0.45, 1.8) }); };
  function stepHold(dt) {
    const was = cam.wasOver; cam.wasOver = cam.override;
    if (!held) return;
    const s = subject(held.id), far = s && dist(player.w.n, v.norm(s.feet)); if (!s || cam.view !== 'wander' || opening) { letGo(); return; } Object.assign(held, s);
    held.from = Math.min(held.from, far); if (far > Math.max(HOLD.far, held.from + 3)) { letGo(); return; }
    if (was && !cam.override && was !== 'bench') facingOn();      // back from a closer look: stay on the side it left you
    held.wait = Math.max(0, held.wait - dt); if (!held.on) {
      if (far < HOLD.near) { held.on = true; slide(); held.step = true; }
      else if (!held.wait) { const h = tangent(cam.heading, player.w.n); cam.heading = rotate(h, player.w.n, signedAngle(h, toward(player.w, v.norm(s.feet)), player.w.n) * Math.min(1, dt * (reducedMotion ? 60 : 1.8))); return; } else return;
    }
    if (held.wait || cam.override) return;      // your finger has it, or something else does
    const things = around(held.id), pose = heldPose(), out = turn => { const p = pose.look(turn); return v.add(p.target, v.mul(v.sub(p.pos, p.target), 1.25)); };
    if (!held.step && !hidden(out(0), [s.face], things)) return;
    held.step = true; const turn = clearTurn(out, [s.face], things); if (Math.abs(turn) < 0.01) { held.step = false; held.round = 0; return; }
    if (reducedMotion && !glide) slide();
    held.round += (Math.sign(turn) * 1.1 - held.round) * Math.min(1, dt * 4); const u = v.norm(held.aim); cam.heading = rotate(tangent(cam.heading, u), u, reducedMotion ? turn : Math.sign(turn) * Math.min(Math.abs(turn), Math.abs(held.round) * dt));
  }
  // the faces of whoever's on the bench with you, and the middle of them
  function sitters() {
    const mine = surface(player.w.n, player.lift + 0.98), L = [mine]; if (player.perch) L[0] = inGarden([RAIL, SIZE.seat + 0.68, player.perch.side * 0.31]).pos; else if (!angler.gone) L.push(anglerHead());
    if (['bench', 'garden'].includes(hatch.mode)) L.push(surface(hatch.w.n, hatch.lift + 0.38 * STAGE_SCALE[stageOf(garden.hatched)])); return L;
  }
  function seatMiddle() { return player.perch || cam.held === 'garden' ? inGarden([RAIL - 0.1, SIZE.seat + 0.42, 0]).pos : surface(seatPoint([-0.85, 1.2]), 0.78); }
  /** A drag or the stick while you're sitting: whatever else the view was on, it comes back to the two of you */
  function lookRound() {
    const own = player.perch ? 'garden' : 'bench'; if (cam.override === own || onCard) return; birdsong.hush(); angler.toldUntil = -1; gardenerTold = juniperTold = -1;
    slide(); cam.override = own;
  }
  // sitting still, it comes round a little if the rod or the lantern's post is across a face
  function turnSeat(dt, k) {
    const p = player.perch ? gardenPose() : benchPose(), tilt = p.high + seat.tilt;
    if (Math.abs(push.x) + Math.abs(push.y) > 1e-3) seat.still = 0; else seat.still = (seat.still || 0) + dt;
    seat.turn += push.x * k; seat.turn = Math.atan2(Math.sin(seat.turn), Math.cos(seat.turn)); seat.tilt = clamp(tilt + push.y * k, SEAT.low, SEAT.high) - p.high; seat.zoom = clamp(seat.zoom * Math.exp(push.z * k), SEAT.near, SEAT.back);
    if (player.perch || seat.still < 0.4 || Math.abs(seat.turn) < 0.5 || cam.override !== 'bench') return;
    const r = rodSeen || frame.rod, things = [post(at(D.lantern[0], D.lantern[1]), 0, D.lantern[2], 0.08)]; if (angler.fishing && r?.grip && r.tip) things.push({ a: r.grip, b: r.tip, r: 0.05 });
    const look = sitters(), eye = turn => seatPose(benchOpens, seatMiddle(), { ...seat, turn: seat.turn + turn }).pos, turn = clearTurn(eye, look, things, { most: 0.8, spare: 0.1 });
    if (hidden(eye(0), look, things, 0.06)) seat.turn += Math.sign(turn) * Math.min(Math.abs(turn), dt * (reducedMotion ? 9 : 0.35));
  }
  // the two of you on the Moon Garden's bench, from behind and to one side, with the flowers and the meadow beyond
  function gardenPose() {
    const s = player.perch?.side ?? 1, k = M.scale; return seatPose({ pos: place(M.frame, 5.1 * k, 2.95 * k, s * 0.7 * k), target: place(M.frame, 0.1 * k, 0.3 * k, -s * 0.08 * k), up: M.frame.u }, seatMiddle(), seat);
  }
  // low, from the path a little to one side of the cushion, with the door and its jamb beyond
  function cushionPose() {
    const side = v.cross(CUSHION.n, CUSHION.out);
    // from out on the path and off to the side away from the door, so you, standing to tuck it in, are not in the way
    // looking down on it, with the cushion in the top half of the screen, clear of the cards
    const eyeN = v.norm(v.add(CUSHION.n, v.add(v.mul(CUSHION.out, 1.6 / RADIUS), v.mul(side, -1.4 / RADIUS))));
    return { pos: surface(eyeN, 1.85), target: surface(CUSHION.n, -0.2), up: eyeN };
  }
  // in front of the old Mitten Spruce, looking into its hollow, from whichever side you aren't standing on
  function hollowPose() {
    const d = v.sub(v.mul(player.w.n, RADIUS), v.mul(SPRUCE.n, RADIUS)), side = v.dot(d, v.cross(SPRUCE.n, SPRUCE.front)) > 0 ? -1 : 1, eye = SPRUCE.out(4.7, 1.7 * side);
    return { pos: surface(eye, 1.75), target: surface(SPRUCE.out(0.5), -0.32), up: eye };   // the hollow in the top half of the screen, clear of the cards
  }
  // close on the doorframe, the little one standing against it and the marks above its head
  function measurePose() {
    const fr = COTTAGE_FRAME;
    return { pos: place(fr, -1.55, 1.25, 6.3), target: place(fr, -0.52, 0.90, 3.95), up: fr.u };   // far enough back for a phone held upright
  }
  // low over the water past the frog, with the bench beyond him
  function frogPose() {
    const fr = D.frame, up = at(0.8, -1.2);
    return { pos: place(fr, 1.4, 0.75, -1.5), target: place(fr, 0.0, -0.3, -0.75), up };
  }

  // ---------- quirks (design 4; D-032) ----------
  // Each kind has a place where it shows, a habit it repeats until you respond, and a short ending, after
  // which the Bond Book gains its page. Walk away and it gives up quietly; it will do it again another time.
  const lilyN = at(D.lily[0], D.lily[1]);
  const QUIRK_SPOT = {
    tiptoe: { n: FAVOURITE.hilltop.n, view: FAVOURITE.hilltop.view, near: 4.5 },
    staring: { n: at(-2.3, -0.4), view: lilyN, near: 4.5 },
    digging: { n: FAVOURITE.orchard.n, view: FAVOURITE.orchard.view, near: 5 },
  };
  function quirkAllowed() {
    if (quirkTest) return true;
    if (visit.hatchedTonight || visit.pagesFound >= PACE.perEvening || visit.time < PACE.intoEvening) return false;
    const found = Object.values(garden.bond.pages), last = found.reduce((m, p) => Math.max(m, p.together || 0), 0);
    return (garden.bond.together || 0) - last >= (found.length ? PACE.between : PACE.first);
  }
  const ENDING = { showoff: 2.4, circles: 5, chatter: 3.4, preen: 2.2, pounce: 2.2, tiptoe: 3, stillness: 4, zoomies: 4, staring: 3.6, digging: 3.2 };
  const quirkLine = (kind, key) => ownEars(BOND.kinds[kind][kind === 'stillness' && !angler.fishing ? key + 'Pad' : key].replace(/\{n\}/g, garden.hatched.name));
  const quirkOpen = () => hatch.mode === 'quirk' && hatch.q.phase === 'do' && hatch.q.t > 0.8;
  function quirkReady(kind, nearBench) {
    const h = hatch, follow = h.mode === 'follow', sp = QUIRK_SPOT[kind];
    if (kind === 'preen') return follow && h.petAt != null && visit.time - h.petAt > 1.6 && visit.time - h.petAt < 6;
    if (kind === 'chatter') return follow && quirkIdle > 2 && frog.visible && frog.away < 0 && dist(player.w.n, PLACES.dock) < 6 && dist(h.w.n, lilyN) < 5;
    if (kind === 'stillness') return h.mode === 'bench' && h.onBenchT > 3 && angler.activity !== 'snag';
    if (sp) return follow && quirkIdle > 2 && dist(player.w.n, sp.n) < sp.near && player.mode === 'free';   // when you pause there
    // anywhere you stop for a moment, out in the open
    return follow && quirkIdle > 3 && player.mode === 'free' && dist(h.w.n, player.w.n) < 2.5 && !nearBench && !onWalkway(player.w.n);
  }
  function startQuirk(kind) {
    const h = hatch;
    h.q = { kind, phase: QUIRK_SPOT[kind] ? 'go' : 'do', t: 0, walk: 0, beat: -1, ang: 0, dir: 1, said: {} , from: h.mode };
    h.mode = 'quirk';
    if (h.q.phase === 'do') beginQuirk();
  }
  function beginQuirk() {
    const q = hatch.q;
    q.phase = 'do'; q.t = 0;
    if (q.kind === 'zoomies') { const off = v.sub(hatch.w.n, player.w.n), side = v.cross(player.w.n, player.w.f); q.ang = Math.atan2(v.dot(off, side), v.dot(off, player.w.f)); }
    caption(quirkLine(q.kind, 'observe'));
    if (q.kind === 'stillness' || q.kind === 'staring') hatch.still = true;
    if (q.kind === 'chatter') frog.heardThisVisit = true;   // its own line, not the frog's
    if (player.mode === 'free' && !player.auto) cam.aimUntil = visit.time + 2.5;   // the camera comes round so you can see it
  }
  function respondQuirk() {
    if (!quirkOpen()) return;
    const q = hatch.q;
    q.phase = 'resolve'; q.t = 0; q.beat = -1;
    caption(quirkLine(q.kind, 'resolve'));
    if (q.kind === 'showoff' || q.kind === 'pounce' || q.kind === 'zoomies') wave();
    if (q.kind === 'pounce') { q.from = hatch.w.n; q.to = v.norm(v.add(player.w.n, v.mul(player.w.f, 0.45 / RADIUS))); }
    if (q.kind === 'tiptoe') turnToward(player.w, toward(player.w, QUIRK_SPOT.tiptoe.view), Math.PI);
    if (q.kind === 'staring' && player.mode === 'free') turnToward(player.w, toward(player.w, lilyN), Math.PI);
  }
  function endQuirk(found) {
    const h = hatch, kind = h.q.kind;
    h.mode = kind === 'stillness' && h.q.from === 'bench' ? 'bench' : 'follow';
    h.q = null; h.still = false; h.lieTo = 0;
    quirkNext = visit.time + (found ? 45 : 30);
  }
  function findPage(kind) {
    garden.bond.pages[kind] = { foundAt: new Date(now + visit.time * 1000).toISOString(), visit: garden.visits, together: Math.round(garden.bond.together || 0) };
    visit.pagesFound++; quirkTest = false;
    emit('bond', { kind, delay: 0.9 });
    emit('sound', { name: 'chime', delay: 0.7 });
    hint('bond', 6);
    // the last page: understanding it lets it grow into itself. It gets sleepy and leads you home (design 5)
    const H = garden.hatched;
    if (H && allPagesFound(garden) && stageOf(H) === 'hatchling' && !H.growth?.sleepy) { H.growth = { ...(H.growth || {}), sleepy: iso() }; visit.sleepyAt = visit.time + 8; }
    emit('save');
  }
  function updateQuirk(dt, stepToward) {
    const h = hatch, q = h.q, k = q.kind;
    q.t += dt;
    // walk away and it gives up, quietly, for now
    if (q.phase !== 'resolve' && (dist(player.w.n, h.w.n) > (k === 'zoomies' ? 9 : 7) || q.t > 60)) { if (k === 'stillness') h.lift = D.bench.seatHeight + 0.01; endQuirk(false); return; }
    if (q.phase === 'go') {
      const sp = QUIRK_SPOT[k];
      if (dist(h.w.n, sp.n) > 0.2 && (q.walk += dt) < 9) { stepToward(sp.n, 1.7, dt); return; }
      beginQuirk();   // something in the way: it does it where it got to
    }
    const R = q.phase === 'resolve', t = q.t, once = id => (q.said[id] ? false : (q.said[id] = true));
    const beat = period => { const n = Math.floor(t / period); if (n === q.beat) return false; q.beat = n; return true; };
    h.speed = 0; h.hop = 0; h.lift = k === 'stillness' ? D.bench.seatHeight + 0.01 : groundLift(h.w.n);
    const faceYou = r => turnToward(h.w, toward(h.w, player.w.n), dt * r);
    const pose = (pitch, roll, ears, tall) => Object.assign(h.poseTo, { pitch, roll, ears, tall });
    const spin = (rate, hop) => { h.w.f = rotate(h.w.f, h.w.n, rate * dt); h.lift += hop; };
    if (k === 'showoff') {
      // a spinning hop, then a look to see whether you saw
      const c = t % 2.8;
      if (!R && beat(2.8)) emit('sound', { name: 'hop' });
      if (R && once('hop')) emit('sound', { name: 'hop' });
      if (grown() && c < 1 && (!R || t < 1)) { faceYou(6); if (springs()) h.spring = hopAt(c, 0.35, HOP_TIME); h.lift += hopLift(c, 0.35); pose(-0.15, 0, 0.5, 0.05); }
      else if (c < 0.7 && (!R || t < 0.7)) { spin(Math.PI * 2 / 0.7, Math.sin(Math.PI * c / 0.7) * (R ? 0.36 : 0.3)); pose(-0.15, 0, 0.5, 0.05); }   // (a Budling hops where it is, and its buds flutter: see below)
      else { faceYou(6); pose(-0.2, Math.sin(t * 5) * 0.08, 0.55, 0.12); }   // chin up, ears up, standing tall: did you see?
      if (R && t > 0.75 && once('pleased')) { h.squish = 1; h.earT = [0.01, 0.01]; h.eyesClosedUntil = visit.time + 0.9; emit('sound', { name: 'trill' }); }
    } else if (k === 'circles') {
      // three turns round on the spot, a flop, then up and round again, never quite right
      const c = R ? t : t % 9, turning = R ? t < 2.4 : c < 7.2;
      if (turning) { h.lieTo = 0; h.w.f = rotate(h.w.f, h.w.n, 2.6 * dt); walk(h.w, h.w.f, 0.95 * dt); h.speed = 0.95; h.hopT += dt * 5; if (!grown()) h.lift += Math.abs(Math.sin(h.hopT)) * 0.07; pose(0.3, 0.12, 0, 0); }   // nose down, sniffing out the spot
      else { h.lieTo = 1; if (once(R ? 'settled' : 'flop' + Math.floor(t / 9))) { h.squish = 0.7; emit('sound', { name: R ? 'trill' : 'tap', gain: 0.6 }); } if (R) { faceYou(3); h.eyesClosedUntil = t > 3.4 ? visit.time + 0.3 : 0; } }
    } else if (k === 'chatter') {
      // the frog croaks, it trills back; round and round, until you stop to listen and they both go quiet
      turnToward(h.w, toward(h.w, lilyN), dt * 4);
      const period = R ? 1.5 : 3.2, c = t % period;
      frog.croakT = 0;
      if ((!R || t < 1.6) && beat(period)) { sing(); emit('sound', { name: 'croak' }); q.reply = true; }
      if (q.reply && c > 0.65) { q.reply = false; h.squish = 0.8; h.earT = [0.01, 0.12]; emit('sound', { name: 'trill' }); }
      if (springs() && c > 0.35 && c < 1.4 && (!R || t < 1.5)) h.spring = hopAt(c, 0.65, HOP_TIME);
      if (c > 0.65 && c < 1.05) { h.lift += grown() ? hopLift(c, 0.65) : Math.sin(Math.PI * (c - 0.65) / 0.4) * 0.14; pose(-0.3, 0, 0.6, 0.12); }   // a little hop, chin up: its answer
      else pose(0.12, 0, 0.45, 0);   // leaning in to listen
    } else if (k === 'preen') {
      // one ear, then the other, smoothed very carefully
      if (!R && beat(0.9)) { h.earT[q.beat % 2] = 0.01; h.squish = Math.max(h.squish, 0.35); }
      if (!R) { const side = q.beat % 2 ? 1 : -1; pose(0.28, side * 0.32, 0, -0.06); h.eyesClosedUntil = visit.time + 0.2; h.w.f = rotate(h.w.f, h.w.n, Math.sin(t * 3.4) * dt * 0.8); }   // head tipped, eyes shut, smoothing one side
      if (R && once('wriggle')) { h.squish = 1; h.earT = [0.01, 0]; emit('sound', { name: 'trill' }); }
      if (R) { faceYou(4); pose(-0.12, Math.sin(t * 9) * 0.1 * Math.max(0, 1 - t), 0.4, 0.1); }
    } else if (k === 'pounce') {
      if (!R) {
        // round and round after its tail, then a dizzy wobble
        const c = t % 2.6;
        if (beat(2.6)) emit('sound', { name: 'hop' });
        if (grown() && c < 1.6) { spin(4.5, 0); h.speed = 0.7; pose(0.25, -0.2, 0.3, -0.12); }   // (a Budling keeps its feet on the ground for it)
        else if (c < 1.6) { spin(7.5, Math.abs(Math.sin(t * 12)) * 0.1); pose(0.25, -0.2, 0.3, -0.12); }   // crouched, chasing round
        else { h.w.f = rotate(h.w.f, h.w.n, Math.sin(t * 9) * dt * 2.2); pose(0, Math.sin(t * 6) * 0.22, -0.2, 0); }   // dizzy
      } else {
        // and then your fingers, which are much more interesting
        // (a Budling runs up on its own feet and pounces only the last little way. The fox's own pounce takes him up; the others have the one small hop, and the bunny gathers herself for hers)
        const near = dist(h.w.n, q.to), big = grown();
        if (big && !q.sprung) { if (near > REACH && (q.ran = (q.ran || 0) + dt) < 3) { q.t = 0; stepToward(q.to, 2.1, dt); return; } q.sprung = true; q.from = h.w.n; if (near > REACH) q.to = v.norm(v.lerp(h.w.n, q.to, REACH / near)); }
        const bun = lop(), j = bun ? clamp((t - CROUCH) / HOP_TIME, 0, 1) : springs() ? clamp((t - LEAPS.up + GATHERED) / (LEAPS.down - LEAPS.up), 0, 1) : Math.min(1, t / (big ? HOP_TIME : 0.5)); if (bun && !reducedMotion) h.spring = hopAt(t, CROUCH, HOP_TIME);
        h.w.n = v.norm(v.lerp(q.from, q.to, big ? j : smooth(j))); if (!big) h.lift += Math.sin(Math.PI * j) * (garden.hatched.family === 'fox' ? 0.2 : 0.32); else if (bun) h.lift += hopLift(t, CROUCH); else if (!springs()) h.lift += hopLift(t); if (!big || near > 0.1) faceYou(10); pose(j < 1 ? 0.2 : -0.15, 0, 0.5, 0);
        if (j >= 1 && once('land')) { h.squish = 1; h.earT = [0.01, 0.2]; emit('sound', { name: 'hop' }); }
      }
    } else if (k === 'tiptoe') {
      // hop after hop at the top of the hill, to see that little bit further
      turnToward(h.w, toward(h.w, QUIRK_SPOT.tiptoe.view), dt * 4);
      if (!R) { const c = t % 1.5; if (springs()) h.spring = c > 1.2 ? hopAt(c - 1.5, 0, HOP_TIME) : c < 0.65 ? hopAt(c, 0, HOP_TIME) : null; if (grown()) h.lift += hopLift(c); else if (c < 0.6) h.lift += Math.sin(Math.PI * c / 0.6) * 0.32; pose(-0.35, 0, 0.6, 0.16); if (beat(1.5)) { h.earT = [0.01, 0.01]; emit('sound', { name: 'hop', gain: 0.7 }); } }   // stretched tall, gazing up and out
      else { pose(-0.15, 0, 0.3, 0); if (t > 1.2 && once('content')) { h.squish = 0.5; h.eyesClosedUntil = visit.time + 1.2; } }
    } else if (k === 'stillness') {
      // not an ear, not a blink: watching the float the way the Angler does, until the float bobs
      turnToward(h.w, facePond(h.w.n), dt * 3);
      pose(0.14, 0, 0.55, 0.1);   // sat up very straight, leaning to the float, ears pricked
      if (R && t > 2.2 && t < 2.6) h.lift += grown() ? hopLift(t, 2.2) : Math.sin(Math.PI * (t - 2.2) / 0.4) * 0.1;
      if (R && t > 2.2 && once('bob')) { if (angler.fishing) angler.kick = 1; h.squish = 0.45; h.earT = [0.01, 0.01]; emit('sound', { name: 'trill', gain: 0.5 }); }
    } else if (k === 'zoomies') {
      if (!R) {
        // a wide loop round you, ears flat, and back the other way, faster
        if (beat(5)) q.dir = q.beat % 2 ? -1 : 1;
        q.ang += q.dir * (1.7 + Math.min(1, t / 10) * 0.6) * dt;
        const side = v.cross(player.w.n, player.w.f), off = v.add(v.mul(player.w.f, Math.cos(q.ang)), v.mul(side, Math.sin(q.ang)));
        stepToward(v.norm(v.add(player.w.n, v.mul(off, 1.9 / RADIUS))), 3.6, dt); pose(0.22, q.dir * -0.18, -0.35, -0.06);   // leaning into the turn, ears flat
      } else {
        // once more round, and straight into your arms
        const arms = v.norm(v.add(player.w.n, v.mul(player.w.f, 0.38 / RADIUS)));
        if (!q.said.in && dist(h.w.n, arms) > 0.08 && t < 2) stepToward(arms, 3.6, dt);
        else { if (once('in')) { h.squish = 1; h.lieTo = 1; emit('sound', { name: 'trill' }); } faceYou(5); h.eyesClosedUntil = visit.time + 0.3; }
        if (!q.said.in) pose(0.2, 0, -0.3, 0);
      }
    } else if (k === 'staring') {
      turnToward(h.w, toward(h.w, lilyN), dt * 3);
      if (!R || t < 0.8) pose(0.42, 0, 0.6, 0.04);   // leaning right out over the water
      if (R && t > 0.8 && once('ring')) { frog.ripples.push(0); h.squish = 0.6; }
      if (R && t > 0.8 && t < 1.2) h.lift += grown() ? hopLift(t, 0.8) : Math.sin(Math.PI * (t - 0.8) / 0.4) * 0.12;   // a start, back from the edge
      if (R && t > 1.8 && t < 2.6) { h.still = false; faceYou(4); pose(-0.1, 0, 0.5, 0); }
    } else if (k === 'digging') {
      // earth flying, nose right down in it; then patted back down, very carefully
      turnToward(h.w, toward(h.w, QUIRK_SPOT.digging.view), dt * 4);
      if (!R) { if (beat(0.24)) { h.squish = 0.6; if (q.beat % 6 === 0) emit('sound', { name: 'shuffle', gain: 0.7 }); } h.lift += Math.abs(Math.sin(t * 13)) * 0.03; pose(0.55, Math.sin(t * 17) * 0.16, -0.15, -0.08); }   // nose right down, scrabbling
      else { pose(t < 2 ? 0.3 : 0, 0, 0.2, 0); if (t > 0.8 && once('pat1')) { h.squish = 0.6; emit('sound', { name: 'tap', gain: 0.6 }); } if (t > 1.6 && once('pat2')) { h.squish = 0.6; emit('sound', { name: 'tap', gain: 0.6 }); } if (t > 2.2) h.eyesClosedUntil = visit.time + 0.3; }
    }
    if (R && t > ENDING[k]) { findPage(k); endQuirk(true); }
  }

  // a big yawn, a slow blink at you, and a look toward home
  function updateSleepy(dt) {
    const h = hatch;
    h.sleepT += dt; h.speed = 0; h.hop = 0; h.lift = groundLift(h.w.n);
    if (!h.yawned) { h.yawned = true; h.stretch = 1.6; caption(ownEars(GROWTH.sleepy(garden.hatched.name))); emit('sound', { name: 'trill', gain: 0.5 }); hint('sleepy', 4); }
    turnToward(h.w, h.sleepT < 1.8 ? toward(h.w, player.w.n) : toward(h.w, APPROACH), dt * 2.5);
    Object.assign(h.poseTo, { ears: -0.3, pitch: 0.05 });
    if (h.sleepT > 1.6 && h.sleepT < 2.1) h.eyesClosedUntil = visit.time + 0.1;
    if (h.sleepT > ({ bear: 4.8, fox: 4.4 }[garden.hatched?.family] || 3)) { h.mode = 'homeward'; h.home = null; }
  }
  let hollowIdle = 0, hollowNext = 0, hollowSaid = 0;
  // near enough to the old Mitten Spruce, and on the side its hollow looks out of
  function inFront(far = 4.9) {
    const d = v.sub(v.mul(player.w.n, RADIUS), v.mul(SPRUCE.n, RADIUS)), l = v.len(d);
    return l < far && l > 1.5 && v.dot(d, SPRUCE.front) > 0.6 * l;
  }
  // in by the front, round to look back at you, down, and before long asleep
  function updateHollow(dt, stepToward) {
    const h = hatch, leave = player.mode !== 'free' || !inFront(5.7) || visit.sleepyAt != null;
    if (leave) {
      const slept = h.asleep; h.asleep = false; h.lieTo = 0; hollowNext = visit.time + 45; if (cam.override === 'hollow') cam.override = null;
      if (h.hollowT > 0 && hollowSaid === 1) { hollowSaid = 2; caption(ownEars(HATCHLING.hollowOut(garden.hatched?.name || 'Your hatchling'))); }
      if (slept) { h.stretch = 1.6; h.wakeT = 1.6; h.mode = 'waking'; } else h.mode = 'follow';
      h.hollowT = 0; return;
    }
    if (!h.hollowT) {
      const den = SPRUCE.out(grown() ? 0.86 : garden.hatched?.family === 'axolotl' ? 0.68 : 0.46), goal = h.hollowIn ? den : SPRUCE.mouth;      // frills are wide, and so is anybody who's grown
      h.hollowWalk += dt;
      if (dist(h.w.n, goal) > 0.1 && h.hollowWalk < 14) { stepToward(goal, h.hollowIn ? 0.8 : 1.5, dt); return; }
      if (!h.hollowIn) { h.hollowIn = true; return; }
      h.w.n = den; h.hollowT = 0.001; h.squish = 0.6; emit('sound', { name: 'shuffle', gain: 0.5 });
      if (!hollowSaid) { hollowSaid = 1; caption((grown() ? GROWTH : HATCHLING).hollowIn(garden.hatched?.name || 'Your hatchling')); }
      if (player.mode === 'free' && !cam.override) cam.override = 'hollow';
    }
    h.hollowT += dt; h.speed = 0; h.hop = 0; h.lift = 0;
    // round once and round again, and then its face to the door
    const t = smooth(Math.min(1, h.hollowT / 3)), out = tangent(SPRUCE.front, h.w.n);
    if (reducedMotion || t >= 1) turnToward(h.w, out, dt * 3.2); else h.w.f = rotate(out, h.w.n, (1 - t) * Math.PI * 3);
    if (h.hollowT > 5) { if (!h.asleep) emit('sound', { name: 'trill', gain: 0.4 }); h.asleep = true; h.eyesClosedUntil = visit.time + 0.5; }
  }
  // the way home (growth.js homeRoute), at a sleepy pace, stopping to wait if you fall behind
  function updateHomeward(dt, stepToward) {
    const h = hatch;
    if (!h.home) h.home = { route: homeRoute(h.w.n, { onJetty: onWalkway(h.w.n) }), best: Infinity, stall: 0, veer: 0, side: 1, waiting: false, t: 0 };
    const H = h.home;
    H.t += dt;
    Object.assign(h.poseTo, { pitch: 0.06, ears: -0.3 });
    while (H.route.length > 1 && dist(h.w.n, H.route[0]) < 0.3) { H.route.shift(); H.best = Infinity; H.stall = 0; }
    const goal = H.route[0], gd = dist(h.w.n, goal), far = dist(player.w.n, h.w.n);
    const ahead = far > 0.3 && v.dot(toward(h.w, player.w.n), toward(h.w, goal)) > 0.2;
    if (H.waiting ? far > 2.4 : far > 4 && !ahead) {
      if (!H.waiting && !H.saidWait) { H.saidWait = true; caption(GROWTH.waits); }
      H.waiting = true; h.speed = 0; h.hop = 0; h.lift = groundLift(h.w.n);
      turnToward(h.w, toward(h.w, player.w.n), dt * 2.5);
      if (visit.time % 4 < 0.7) h.eyesClosedUntil = visit.time + 0.1;   // slow blinks
      return;
    }
    H.waiting = false;
    if (H.route.length === 1 && gd < 0.15) {   // at the cushion: up onto it
      h.jump = { from: h.w.n, to: CUSHION.n, h0: groundLift(h.w.n), h1: CUSHION.top, t: 0, mode: 'cushion', face: CUSHION.out };
      h.cushT = 0; emit('sound', { name: 'hop' });
      return;
    }
    // something in the way and no headway: veer round it, one side then the other
    if (gd < H.best - 0.02) { H.best = gd; H.stall = 0; } else if ((H.stall += dt) > 0.8 && !(H.veer > 0)) { H.veer = 0.8; H.side = -H.side; }
    let target = goal;
    if (H.veer > 0) {
      H.veer -= dt;
      target = v.norm(v.add(h.w.n, v.mul(rotate(toward(h.w, goal), h.w.n, 1.2 * H.side), 0.6 / RADIUS)));
      if (H.veer <= 0) { H.stall = 0; H.best = gd; }
    }
    stepToward(target, 0.95, dt);
  }
  // on the cushion: round three times, then down, very nearly asleep, until it's tucked in
  function updateCushion(dt) {
    const h = hatch;
    h.cushT = (h.cushT || 0) + dt; h.speed = 0; h.hop = 0; h.lift = CUSHION.top;
    if (!h.saidCushion) { h.saidCushion = true; caption(GROWTH.cushion(garden.hatched.name)); }
    if (h.cushT < 4.2) { h.w.f = rotate(h.w.f, h.w.n, 4.5 * dt); h.lift += Math.abs(Math.sin(h.cushT * 6)) * 0.03; Object.assign(h.poseTo, { pitch: 0.3, ears: -0.1 }); h.lieTo = 0; }
    else { turnToward(h.w, CUSHION.out, dt * 3); h.lieTo = 1; h.eyesClosedUntil = visit.time + 0.3; Object.assign(h.poseTo, { ears: -0.35 }); }
  }
  // a budling bringing you a windfall
  function updateFetch(dt, stepToward) {
    const h = hatch, front = v.norm(v.add(player.w.n, v.mul(player.w.f, 0.5 / RADIUS)));
    h.fetchT = (h.fetchT || 0) + dt;
    if (dist(h.w.n, front) > 0.2 && h.fetchT < 15) { stepToward(front, 1.9, dt); return; }
    h.speed = 0; h.hop = 0; h.lift = groundLift(h.w.n);
    turnToward(h.w, toward(h.w, player.w.n), dt * 6);
    orchard.handOver(h.w.n, player.w.n);
    h.squish = 0.9; h.mode = orchard.st.gift ? 'apple' : 'follow';
  }

  const freeToPlay = () => !trial && !carry && !rest && plays() && !hatch.asleep && !hatch.holding && !hatch.stretch &&
        !visit.ended && visit.sleepyAt == null && !quirkTest && !held && !gazed && !cam.override && !cam.tripod &&
        cam.view !== 'planet' && !teller() && !player.auto && player.mode==='free' && player.speed<0.1 &&
        !orchard.held && !orchard.st.carried && !orchard.st.gift && !planting && !nestVisit.on;
  function updateHatchling(dt, nearBench, before, framed, transition) {
    const h = hatch, slow = reducedMotion ? 0.35 : 1;
    h.square = clamp((h.square || 0) + ((h.jump ? h.jump.mode === 'garden' : h.mode === 'garden' || h.admire?.from === 'garden') ? dt : -dt) / 0.4, 0, 1);
    h.stretch = Math.max(0, h.stretch - dt);
    h.squish = Math.max(0, h.squish - dt * 2.2);
    h.look = Math.max(0, h.look - dt);
    // ears flick now and then
    for (let i = 0; i < 2; i++) {
      if (h.earT[i] > 0) { h.earT[i] += dt; if (h.earT[i] > 0.45) h.earT[i] = 0; }
      else if (!h.still && rand() < dt * 0.12) h.earT[i] = 0.01;
    }
    const benchSeat = seatPoint(D.seats.hatchling);
    h.glad = Math.max(0, (h.glad || 0) - dt * 1.2);
    if (h.mode === 'waiting') {
      h.speed = 0; h.hop = 0;
      // asleep on its cushion, bigger: in the morning it wakes by itself; on a later visit, when you come
      if (visit.scene === 'cushion') { h.lift = CUSHION.top; h.eyesClosedUntil = visit.time + 0.5; if ((visit.morning > 0 && visit.time > 3.5) || near(h.w.n, 1.2)) wake(); return; }
      if (h.asleep) { h.eyesClosedUntil = visit.time + 0.5; if (near(h.w.n, 0.9)) wake(); }
      else if (visit.scene === 'bench') { if (near(benchSeat, 2.6)) wake(); }
      else { turnToward(h.w, toward(h.w, at(D.lily[0], D.lily[1])), dt * 2); if (near(h.w.n, 2.0)) wake(); }
      return;
    }
    if (h.mode === 'nest') return;      // nestVisit.js has it
    if (h.mode === 'waking') { h.wakeT -= dt; if (h.wakeT <= 0) { h.mode = 'follow'; h.wokeAt = visit.time; } return; }
    h.lie += (h.lieTo - h.lie) * Math.min(1, dt * 4);
    h.spring = null;
    // body language (D-032): lean, tilt, ears held and standing tall ease toward what the moment asks
    for (const key in h.pose) { h.pose[key] += (h.poseTo[key] - h.pose[key]) * Math.min(1, dt * 7); h.poseTo[key] = 0; }
    if (h.mode === 'bench') h.onBenchT = (h.onBenchT || 0) + dt; else h.onBenchT = 0;
    // (the Test room's comparison waits for none of these. An ordinary garden always does)
    if (games?.tick(dt,stepToward, freeToPlay())) return;
    // a hop up onto the bench or the cushion, or down again
    if (h.jump) {
      h.speed = 0;   // in the air, not walking
      const arc = grown() ? h.jump.hop ??= hopArc(h.jump.h0, h.jump.h1) : null, long = arc ? arc.long : 0.55;   // a Budling's is a real hop (hops.js)
      if (springs() && !reducedMotion) {
        h.jump.wait ??= CROUCH;
        if (h.jump.wait > 0) { h.jump.wait -= dt; h.spring = leap().up - Math.max(0, h.jump.wait); turnToward(h.w, h.jump.face, dt * 10); return; }
        h.spring = hopAt(Math.min(1, h.jump.t + dt / long), 0, 1);
      }
      h.jump.t = Math.min(1, h.jump.t + dt / long);
      const t = arc ? h.jump.t : smooth(h.jump.t);
      h.w.n = v.norm(v.lerp(h.jump.from, h.jump.to, t));
      const heightT = h.jump.mode !== "play" ? t : h.jump.h1 > h.jump.h0 ? Math.min(1,t*2) : Math.max(0,t*2-1);
      h.lift = arc ? arc.at(h.jump.t) : h.jump.h0 + (h.jump.h1 - h.jump.h0) * heightT + Math.sin(Math.PI * h.jump.t) * (h.jump.arc ?? 0.35 * slow);
      turnToward(h.w, h.jump.face, dt * 10);
      if (h.jump.t >= 1) { if (springs() && !reducedMotion) h.landedAt = visit.time; h.mode = h.jump.mode; h.jump = null; if (h.mode === 'bench' && !h.firstHop) { if (!angler.gone) caption(HATCHLING.hopUp); h.firstHop = true; } }
      return;
    }
    if (rest) { stepRest(dt); return; }
    if (carry) { stepCarry(dt); return; }      // before growing up: it waits until it's down again
    // growing up (design 5): sleepy once the last page is found, the walk home, the cushion, the waking
    if (visit.sleepyAt != null && visit.time > visit.sleepyAt && ['follow', 'bench', 'favourite', 'garden'].includes(h.mode)) { getSleepy(); if (h.jump) return; }
    if (h.mode === 'sleepy') { updateSleepy(dt); return; }
    if (h.mode === 'homeward') { updateHomeward(dt, stepToward); return; }
    if (h.mode === 'cushion') { updateCushion(dt); return; }
    if (h.mode === 'tucked') { h.speed = 0; h.hop = 0; h.lift = CUSHION.top; h.eyesClosedUntil = visit.time + 0.5; turnToward(h.w, CUSHION.out, dt * 2); return; }
    if (h.mode === 'growing') { updateGrowing(dt, stepToward, slow); return; }
    if (h.mode === 'fetch') { updateFetch(dt, stepToward); return; }
    // the hollow in the old Mitten Spruce (D-121): stop in front of it and in it goes, for as long as you stay near
    hollowIdle = player.mode === 'free' && !player.auto && player.speed < 0.1 && inFront() ? hollowIdle + dt : 0;
    if (h.mode === 'follow' && !trial && !h.asleep && hollowIdle > 2 && visit.time > hollowNext && !orchard.st.carried && !teller() && visit.sleepyAt == null) { h.mode = 'hollow'; h.hollowT = 0; h.hollowWalk = 0; h.hollowIn = false; }
    if (h.mode === 'hollow') { updateHollow(dt, stepToward); return; }
    // its quirks (D-032): one of its habits, when the moment suits it, until you respond and understand it
    quirkIdle = player.mode !== 'standing' && !player.auto && player.speed < 0.1 ? quirkIdle + dt : 0;
    if (!quirkIdle) idleHeld = 0;
    if (!trial && (h.mode === 'follow' || h.mode === 'bench') && !h.jump && visit.time > quirkNext && quirkAllowed() && cam.override !== 'shake' && cam.override !== 'frog') {
      const q = (garden.hatched?.quirks || []).find(q => !garden.bond.pages[q.kind] && quirkReady(q.kind, nearBench));
      if (q) startQuirk(q.kind);
    }
    if (h.mode === 'quirk') { updateQuirk(dt, stepToward); return; }
    if (h.mode === 'admire') { updateAdmire(dt); return; }
    // on the hill: if you stand about near her knitting, the little one goes to have a look (Volume I, F)
    knitIdle = hill.idleNearChair ? knitIdle + dt : 0;
    if (h.mode === 'follow' && !trial && knitIdle > 5 && !birdsong.night.hatchlingLooked) { h.mode = 'knitting'; h.visitT = 0; birdsong.night.hatchlingLooked = true; }
    // the hill lamp has come on: it goes a little way along the path round the pond and waits for you
    if (h.mode === 'lead' && player.mode === 'sitting') h.mode = 'follow';      // you've sat down instead, so it stays with you
    if (h.mode === 'lead') {
      const spot = at(3.1, -2.3), hillward = toward(h.w, PLACES.hill);
      h.leadT += dt;
      if (h.leadT < 0.8) { h.speed = 0; h.hop = 0; h.lift = 0; turnToward(h.w, hillward, dt * 3); return; }
      if (!h.leadSaid) { h.leadSaid = true; h.earT = [0.01, 0.01]; caption(ownEars(HATCHLING.lead)); emit('sound', { name: 'trill' }); }
      if (dist(h.w.n, spot) > 0.15 && h.leadT < 12) { stepToward(spot, 1.5, dt); return; }
      h.speed = 0; h.hop = 0; h.lift = 0;
      turnToward(h.w, h.leadT % 5 < 2.5 ? toward(h.w, player.w.n) : hillward, dt * 2.5);  // looks back, then on up the path
      if (near(h.w.n, 1.4) || h.leadT > 30) h.mode = 'follow';
      return;
    }
    // the orchard: an apple it's been given, or a windfall to sniff (D-023)
    if (h.mode === 'follow' && orchard.wanted(player.w.n)) { h.mode = 'apple'; }
    if (h.mode === 'apple') {
      const w = orchard.wanted(player.w.n);
      if (!w) { h.mode = 'follow'; }
      else {
        if (dist(h.w.n, w.stand) > 0.1 && !w.gift) { stepToward(w.stand, 1.9, dt); return; }
        h.speed = 0; h.hop = 0; h.lift = 0;
        turnToward(h.w, toward(h.w, w.n), dt * 6);
        if (orchard.attend(w, dt)) { h.squish = 0.55; h.eyesClosedUntil = visit.time + 0.35; if (w.gift && !orchard.st.gift) h.cheerAt = h.ateAt = visit.time; }   // the last bite: a happy hop
        // a budling picks the windfall up and brings it to you (design 5: it can carry things now)
        if (grown() && w.apple && (w.apple.sniffT || 0) > 1.0 && orchard.pickUp(w.apple)) { h.mode = 'fetch'; h.fetchT = 0; }
        return;
      }
    }
    if (h.mode === 'knitting') {
      const chair = HILL.at(HILL.chair[0], HILL.chair[1]), spot = HILL.at(HILL.chair[0] + 0.05, HILL.chair[1] - 0.42);
      if (!h.visitT && dist(h.w.n, spot) > 0.12) { stepToward(spot, 1.2, dt); return; }
      if (!h.visitT) { caption(BIRDSONG_LOOK.look); birdsong.perform({ face: 'glad', seconds: 5 }); emit('sound', { name: 'trill' }); }
      h.visitT += dt; h.speed = 0; h.hop = 0; h.lift = 0;
      turnToward(h.w, toward(h.w, chair), dt * 4);
      if (h.visitT > 4.5) { caption(BIRDSONG_LOOK.done); h.mode = 'follow'; }
      if ((!player.auto || strolling()) && player.speed > 0.5) h.mode = 'follow';
      return;
    }
    // its favourite spot (D-030): linger near it and it trots over and settles there for a while
    const fav = FAVOURITE[garden.hatched?.profile?.spot];
    favIdle = fav && player.mode === 'free' && !player.auto && player.speed < 0.1 && dist(player.w.n, fav.n) < 5 ? favIdle + dt : 0;
    if (h.mode === 'follow' && !trial && fav && favIdle > 4 && visit.time > favNext) { h.mode = 'favourite'; h.favT = 0; h.favWalk = 0; h.favVia = false; }
    if (h.mode === 'favourite') {
      if (!fav || player.mode !== 'free' || dist(player.w.n, fav.n) > 4.5 || h.favT > 24) { h.mode = 'follow'; favNext = visit.time + 90; }
      else if (!h.favT && dist(h.w.n, fav.n) > 0.2 && (h.favWalk = (h.favWalk || 0) + dt) < 9) {
        if (fav.via && !h.favVia && !onWalkway(h.w.n) && dist(h.w.n, fav.via) > 0.2) stepToward(fav.via, 1.5, dt); else { h.favVia = true; stepToward(fav.n, 1.5, dt); }
        return;
      }   // something in the way: it settles where it got to
      else {
        if (!h.favT) { h.squish = 0.6; h.eyesClosedUntil = visit.time + 0.6; emit('sound', { name: 'trill' }); if (!favSaid) { favSaid = true; caption(HATCHLING.favourite(garden.hatched.name, garden.hatched.profile.spot)); } }
        h.favT += dt; h.speed = 0; h.hop = 0; h.lift = groundLift(h.w.n);
        turnToward(h.w, h.favT % 7 < 5 ? toward(h.w, fav.view) : toward(h.w, player.w.n), dt * 2.5);   // takes in the view, glances back at you
        return;
      }
    }
    // up on the Moon Garden's bench beside you, at the other end from the one you came to
    if (h.mode === 'follow' && player.perch && player.mode === 'sitting') {
      h.end = -player.perch.side; const mine = littleOne(h.end);
      if (dist(h.w.n, mine.from) > 0.25 && (h.goT = (h.goT || 0) + dt) < 7) { const [x, z] = M.local(h.w.n), [gx, gz] = M.local(mine.from), a = Math.atan2(z, x), g = Math.atan2(gz, gx), by = Math.atan2(Math.sin(g - a), Math.cos(g - a)); stepToward(Math.abs(by) > 0.3 ? M.at(2.65 * M.scale * Math.cos(a + 0.3 * Math.sign(by)), 2.65 * M.scale * Math.sin(a + 0.3 * Math.sign(by))) : mine.from, 2.1, dt); return; }
      h.goT = 0; h.jump = { from: h.w.n, to: mine.seat.n, h0: groundLift(h.w.n), h1: lifted(mine.seat), t: 0, mode: 'garden', face: tangent(mine.seat.f, mine.seat.n) }; emit('sound', { name: 'hop' });
      return;
    }
    h.goT = 0;
    if (h.mode === 'garden') {
      const s = littleOne(h.end).seat; h.w.n = s.n; h.lift = lifted(s); h.hop = 0; h.speed = 0; turnToward(h.w, tangent(s.f, s.n), dt * 3);
      if (!player.perch || player.mode !== 'sitting') hopDown('follow');
      return;
    }
    const wantsBench = nearBench && (angler.gone || angler.madeRoom) && !angler.shift && player.mode !== 'standing' && !player.auto
      && !(fav?.via && player.mode === 'free' && dist(player.w.n, fav.via) < dist(player.w.n, benchSeat));      // stand where the jetty begins, and one who loves the jetty waits to go out on it
    if (h.mode === 'follow' && wantsBench && dist(player.w.n, benchSeat) < 2.0) {
      const front = at(D.seats.hatchling[0], D.seats.hatchling[1] - 0.45);
      if (dist(h.w.n, front) > 0.2) { stepToward(front, Math.max(1.4, player.speed * 1.1), dt); return; }
      h.jump = { from: h.w.n, to: benchSeat, h0: 0, h1: D.bench.seatHeight + 0.01, t: 0, mode: 'bench', face: facePond(benchSeat) };
      emit('sound', { name: 'hop' });
      return;
    }
    if (h.mode === 'bench') {
      turnToward(h.w, player.mode === 'sitting' || !nearBench ? facePond(h.w.n) : toward(h.w, player.w.n), dt * 3);
      h.lift = D.bench.seatHeight + 0.01; h.hop = 0; h.speed = 0;   // sat down: without this its legs kept the speed it came up with
      // a hatchling whose favourite spot is the dock bench says so once it has sat a while
      if (garden.hatched?.profile?.spot === 'bench' && !favSaid && (h.benchT = (h.benchT || 0) + dt) > 6) { favSaid = true; caption(HATCHLING.favourite(garden.hatched.name, 'bench')); }
      if (!nearBench || player.mode === 'free' && dist(player.w.n, benchSeat) > 2.6) {
        const down = at(D.seats.hatchling[0], D.seats.hatchling[1] - 0.5);
        h.jump = { from: h.w.n, to: down, h0: h.lift, h1: 0, t: 0, mode: 'follow', face: facePond(down) };
        emit('sound', { name: 'hop' });
      }
      return;
    }
    // carrying an apple you gave it: once you stop for a while, it sets it down and eats it
    if (orchard.st.carried) { h.carryT = (h.carryT || 0) + dt; if (h.carryT > 6 && quirkIdle > 3 && dist(h.w.n, player.w.n) < 1.8 && orchard.putDown(h.w.n, player.w.n)) { h.mode = 'apple'; return; } }
    const stage = stageOf(garden.hatched);
    if (h.mode === 'follow' && transition) { h.speed = 0; return; }
    if (garden.hatched && visit.sleepyAt == null && h.mode === 'follow' && !h.holding && !orchard.st.carried && !player.auto && player.mode === 'free' &&
        !h.asleep && (stage === 'hatchling' || stage === 'budling')) {
      const family = garden.hatched.family || 'bunny';
      const composing = framed || held || gazed || cam.tripod || cam.override || cam.view === 'planet';
      if (!outing || outing.family !== family || outing.stage !== stage || (outing.framed && !composing)) {
        const was = outing;
        outing = together(family, stage, { n: before, f: tangent(player.w.f, before) }, h.w);
        if (was?.family === family && was.stage === stage) Object.assign(outing, { interest: was.interest, rest: was.rest, up: was.down ? 0.38 : 0 });
      }
      claimed = true;
      outing.framed = !!composing;
      const eligible = !composing && !visit.ended && !quirkTest && !teller() && !planting &&
        !nestVisit.on && !orchard.held && !orchard.carrying && !orchard.st.gift && !h.stretch && !h.look;
      let nearbySpeed = null;
      if (!eligible) {
        if (trial && trial.state !== 'done') trial.state = composing ? 'framed' : 'busy';
        if (dt > 0) nearbySpeed = pauseHeld(outing, player, dt, composing);
      } else if (sequence?.owner !== garden.hatched || sequence.stage !== stage) {
        sequence = { owner: garden.hatched, stage, next: moments(garden.hatched, stage) };
        outing.moment = null;
      }
      if (eligible && trial && (trialHeld || !outing.moment && !['waiting', 'left', 'done', 'blocked'].includes(trial.state))) { trial.state = 'waiting'; trial.left = 3; outing.moment = null; outing.down = outing.sniff = outing.keen = false; outing.gesture = null; }
      if (eligible && dt > 0) nearbySpeed = pauseNearby(outing, h.w, player, trialHeld ? 0 : dt, sequence.next, fav, quirkIdle - idleHeld, trial, cam.heading);
      if (outing.moment?.phase) idleHeld += dt;      // its small habits carry on afterwards from where they were
      h.speed = nearbySpeed ?? (dt > 0 ? follow(outing, h.w, player.w.n, dt, composing) : 0);
      if (h.speed > .05) {
        h.hopT += dt * (3.2 + h.speed * 1.3);
        h.hop = 1;
        h.bounce = reducedMotion ? 0 : Math.abs(Math.sin(h.hopT)) * .09 * Math.min(1, h.speed * 2);
      } else {
        h.hop = Math.max(0, h.hop - dt * 4);
        // Only the young axolotl uses this lift. The other rigs own their contacts.
        h.bounce = family === 'axolotl' && stage === 'hatchling' ? Math.max(0, (h.bounce || 0) - dt * .65) : 0;
      }
      h.lift = groundLift(h.w.n) + h.bounce;
      return;
    }
    // follow: keep a little behind and to the side of the player, hopping as it goes (a budling a little further)
    // it stays where it is when you turn to have your picture taken
    const ahead = gazed ? tangent(gazed, player.w.n) : player.w.f, side = v.cross(player.w.n, ahead), room = 1 + (STAGE_SCALE[stageOf(garden.hatched)] - 1) * 0.8;
    const goal = v.norm(v.add(player.w.n, v.mul(v.add(v.mul(ahead, -0.75 * room), v.mul(side, -0.55 * room)), 1 / RADIUS)));
    const d = dist(h.w.n, goal);
    if (d > 0.25) stepToward(goal, clamp(d * 1.6, 0.6, Math.max(2.3, player.speed * 1.15)), dt);
    else {
      h.speed = 0; h.hop = Math.max(0, h.hop - dt * 4);
      turnToward(h.w, h.look > 0 ? toward(h.w, player.w.n) : player.w.f, dt * 2.5);
      h.lift = groundLift(h.w.n);
    }
    if (d > 9 && !framed && !gazed && !held && !cam.tripod && !cam.override && cam.view !== 'planet') { h.w.n = goal; h.w.f = player.w.f; } // never lose it on the far side of the planet
    function stepToward(p, speed, dt) {
      h.speed = speed;
      turnToward(h.w, toward(h.w, p), dt * 8);
      walk(h.w, h.w.f, Math.min(speed * dt, dist(h.w.n, p)));
      h.hopT += dt * (3.2 + speed * 1.3);
      h.hop = 1;
      h.bounce = Math.abs(Math.sin(h.hopT)) * 0.09 * slow; h.lift = groundLift(h.w.n) + h.bounce;
    }
  }

  // ---------- what to draw ----------
  const frame = { player: {}, hatchling: {}, angler: {}, gardener: {}, juniper: {}, frog: {}, rod: {}, fireflies: [], sky: null, camera: null, trees: [], treesChanged: false };
  const flies = Array.from({ length: 9 }, (_, i) => ({ a: rand() * 6.28, r: 0.6 + rand() * 2.4, h: 0.4 + rand() * 1.1, s: 0.15 + rand() * 0.25, c: [-0.6 + rand() * 1.8, -1.0 + rand() * 1.8] }));
  function buildFrame(sky, pose) {
    const P = frame.player;
    P.pos = surface(player.w.n, player.lift);
    // seated: the Sit clip moves the body 0.22 m back, so the feet stay in front of the seat
    { const up = benchUp(player.w.n, player.perch ? smooth(player.perch.k) : planting?.k || 0); P.quat = basisQuat(up, tangent(player.w.f, up)); }
    P.hidden = nestVisit.youHidden; frame.hatchling.hidden = nestVisit.littleHidden;
    P.marmalade = nestVisit.marmalade.you || ['both', 'you'].includes(heldMarmalade); frame.hatchling.marmalade = nestVisit.marmalade.little || ['both', 'little'].includes(heldMarmalade);
    P.carry = null; frame.hatchling.carried = null; P.rest = null; frame.hatchling.rests = null;
    P.phase = planting?.phase; P.clip = player.clip; P.rate = player.rate; P.loop = player.loop;
    const play = games?.current;
    if (typeof HOST === "undefined" || HOST === "web") { frame.stone=play?.stone; frame.reflection=play?.reflection; frame.hatchling.carry=!!play?.carry; }
    if (play?.kneel != null) Object.assign(P,{clip:'KneelDown',rate:0,loop:false,phase:play.kneel});
    const H = frame.hatchling, squash = 1 - Math.sin(hatch.squish * Math.PI) * 0.12, stretch = Math.sin(Math.min(1, hatch.stretch / 1.6) * Math.PI);
    H.pos = surface(hatch.w.n, hatch.lift);
    { // pitch tips it forward from its feet (nose down), roll leans it to one side
      // Near a house everyone stands square to it, but the lawn there is still as round as the planet. The grown bunny's paws and long ears lie on the
      // lawn, so she leans the way it does. By the door, on her cushion and indoors she's square like the rest
      const onLawn = lop() && !hatch.square && !hatch.jump && visit.scene !== 'cushion' && !['cushion', 'tucked', 'growing', 'nest', 'bench'].includes(hatch.mode);
      const dip = smooth(nose) * (reducedMotion ? .25 : .36 + Math.sin(visit.time * 13) * .04);      // nose to the ground, as when it's sniffing out a spot
      const P = dip ? { ...hatch.pose, pitch: hatch.pose.pitch + dip } : hatch.pose, n0 = onLawn ? lawnUp(hatch.w.n) : benchUp(hatch.w.n, hatch.square || 0), f0 = tangent(hatch.w.f, n0), r = v.cross(n0, f0), f1 = rotate(f0, r, P.pitch), n1 = rotate(n0, r, P.pitch);
      if (typeof HOST === 'undefined' || HOST === 'web') H.level = basisQuat(n0, f0), H.nod = [P.pitch, P.roll];   // for one whose paws stay where they are: his head does it (budling-bear.js)
      // and where the lawn is higher still under the tips of her ears, she lays them on it, never in it
      if (typeof HOST === 'undefined' || HOST === 'web') H.rise = onLawn && !(hatch.speed > 0.05) ? [1, -1].map(m => Math.min(0.08, Math.max(0, ...[0, 0.2, 0.4].map(z => { const q = v.norm(v.add(H.pos, v.add(v.mul(r, 0.48 * m), v.mul(f0, z)))); return v.dot(n0, v.sub(surface(q, groundLift(q)), H.pos)); })))) : null;
      H.quat = Math.abs(P.pitch) + Math.abs(P.roll) > 0.002 ? basisQuat(rotate(n1, f1, P.roll), f1) : basisQuat(n0, f0);
    }
    H.scale = [1 + (1 - squash) * 0.6, squash * (1 + stretch * 0.14), 1 + (1 - squash) * 0.6];
    // a rest nearby: the grown bunny makes a loaf, as she does beside you. The others lie down as they do for a nap (the bears sit already, so sitting wouldn't show)
    const loafs = lop(), resting = lying && hatch.mode === 'follow';
    H.dozing = resting && !loafs; H.hurry = visit.time < hurryUntil;
    const ownNap = lop() && visit.scene !== 'cushion' && !['cushion', 'tucked'].includes(hatch.mode);   // she lies flat by herself, so nothing presses her flatter
    if (ownNap && (hatch.asleep || hatch.lie > 0.01)) { /* as she is */ }
    else if (hatch.asleep) { const b = Math.sin(visit.time * 1.6) * 0.025; H.scale = [1.12 + b, 0.8 - b, 1.12 + b]; }
    else if (hatch.lie > 0.01) { const k = smooth(hatch.lie); H.scale = [H.scale[0] + 0.16 * k, H.scale[1] - 0.3 * k, H.scale[2] + 0.16 * k]; }   // lying down
    else if (laid > 0.01 && !loafs) { const k = smooth(laid); H.scale = [H.scale[0] * (1 + 0.12 * k), H.scale[1] * (1 - 0.2 * k), H.scale[2] * (1 + 0.12 * k)]; }
    const closed = visit.time < hatch.eyesClosedUntil || stretch > 0.4, drowsy = hatch.mode === 'sleepy' || hatch.mode === 'homeward';
    hatch.eyes += ((closed ? 0.12 : drowsy ? 0.5 : 1) - hatch.eyes) * 0.3;
    if (!closed && !hatch.still && rand() < 0.004) hatch.eyes = 0.15; // a blink
    H.eyes = hatch.eyes;
    H.stretch = hatch.stretch; H.cheer = hatch.cheerAt == null ? null : visit.time - hatch.cheerAt; H.rock = hatch.mode === 'favourite' && hatch.favT ? hatch.favT - 0.8 : null; H.drowsy = drowsy;   // for a companion with moves of her own (felt.js)
    { // how it feels about what's going on, and how the bear and the fox keep you company while you stand about
      const h = hatch, bear = garden.hatched?.family === 'bear', fox = garden.hatched?.family === 'fox', reynard = fox && springs(), bun = lop(), stood = !trial && (!outing?.moment?.phase || outing.moment.phase === 'quiet') && !nose && !laid && h.mode === 'follow' && !(h.speed > 0.05) && !h.asleep ? Math.max(0, quirkIdle - idleHeld) : 0, ago = x => (x == null ? null : visit.time - x);
      const act = h.mode === 'follow' ? outing?.gesture ?? null : null;      // looking into something nearby, grown
      h.besideT = ['bench', 'garden'].includes(h.mode) && player.mode === 'sitting' ? h.besideT ?? visit.time : null;
      const gift = !!orchard.st.gift, there = h.mode === 'apple' && !(h.speed > 0.05);
      H.feeling = play?.face || (hasFeelings(garden.hatched?.family) ? feeling({ mode: h.mode, habit: h.q && h.q.phase !== 'go' ? { kind: h.q.kind, t: h.q.t, done: h.q.phase === 'resolve' } : null, admired: h.admire, woke: ago(h.wokeAt),
        croak: ago(h.croakAt), ate: ago(h.ateAt), snag: ago(h.snagAt), eating: there && gift, sniffing: there && !gift, lead: h.leadT, beside: ago(h.besideT), spot: h.mode === 'hollow' ? h.hollowT : h.favT }) || (outing?.keen ? 'curious' : null) : null);
      H.paw = play?.pat != null ? play.pat : !bear ? null : h.mode === 'quirk' && h.q.kind === 'digging' && h.q.phase === 'resolve' ? h.q.t : stood > 6 && stood < 8.6 ? stood - 6 : act;   // pats the earth back down; or pats beside you, for you to look
      if (typeof HOST === 'undefined' || HOST === 'web') {   // grown, he looks back over his shoulder at his own two buds; and the axolotl, before that, spreads his frills
        const newt = garden.hatched?.family === 'axolotl' && grown(), look = (stood - 24) % 40; H.peek = (bear && grown() || newt || reynard || bun) && stood > 24 && look < (newt ? 7 : 6.4) ? look : null; H.flare = !newt ? null : stood > 6 && stood < 10.6 ? stood - 6 : act;
        H.twitch = !bun ? null : stood > 6 && stood < 12.4 ? stood - 6 : act;   // she gives her ears a flick, one and then the other
      }
      H.lounge = bun && resting || !!outing?.sit && h.mode === 'follow' || (bear || bun) && H.peek == null && (h.mode === 'favourite' && h.favT > 5 || stood > (bun ? 14 : 11));   // then sits right back on his rump; she tucks her paws in and makes a loaf
      // the fox asks you to play: down in front, a wiggle, and a pounce; then his tail goes slowly from side to side. When it's your
      // fingers he's after, the wiggle is over and he's already leaping (2.05 seconds in: LEAP in felt-fox.js)
      H.pounce = !fox ? null : h.mode === 'quirk' && h.q.kind === 'pounce' && h.q.phase === 'resolve' && !(reynard && !h.q.sprung) ? (reynard ? GATHERED : 2.05) + h.q.t : stood > 6 && stood < 10.6 ? stood - 6 : act;
      H.swish = fox && stood > 14 && (stood - 14) % 22 < 5.6 && !(reynard && H.peek != null) ? (stood - 14) % 22 : null;
      if (typeof HOST === 'undefined' || HOST === 'web') { H.tall = play?.tall ?? null; H.spring = !springs() ? null : h.spring ?? (h.landedAt != null && visit.time - h.landedAt < 0.35 ? leap().down + visit.time - h.landedAt : null); }
    }
    H.t = visit.time; H.mode = hatch.mode; H.moving = hatch.speed > 0.05; H.asleep = !!hatch.asleep; H.wiggle = hatch.squish; H.speed = hatch.speed || 0; H.bounce = H.moving && hatch.hop === 1 ? hatch.bounce || 0 : 0;
    H.ears = hatch.earT.map((t, i) => (t > 0 ? Math.sin(t / 0.45 * Math.PI) * 0.6 : 0) - stretch * 0.25 + (hatch.hop ? Math.sin(hatch.hopT + i) * 0.12 : 0) + hatch.pose.ears);
    if (hatch.pose.tall) { const k = hatch.pose.tall; H.scale = [H.scale[0] * (1 - k * 0.4), H.scale[1] * (1 + k), H.scale[2] * (1 - k * 0.4)]; }
    // standing on the cottage step against the doorframe: upright in the cottage's own frame
    if (hatch.place) { H.pos = hatch.place.pos; H.quat = basisQuat(hatch.place.up, hatch.place.face); }
    if (carry && !carry.meet) { const c = carry.c; Object.assign(H, carryPlace(P), { scale: [1, 1, 1], moving: false, asleep: false, bounce: 0, speed: 0, wiggle: 0, feeling: null, peek: null, flare: null, twitch: null, swish: null, pounce: null, paw: null, lounge: false, nod: null, rise: null, stretch: 0, cheer: null, dozing: false });
      H.level = H.quat; H.eyes = Math.min(H.eyes, 1 - 0.88 * c.drowse); P.carry = c; H.carried = c; }
    if (rest && !rest.meet) { const c = rest.c, n0 = lawnUp(hatch.w.n), round = c.spin > 0; Object.assign(H, { level: basisQuat(n0, tangent(hatch.w.f, n0)), scale: [1 + hatch.squish * 0.03, 1 - hatch.squish * 0.04, 1 + hatch.squish * 0.03], moving: round, speed: round ? 0.4 : 0, asleep: false, bounce: 0, wiggle: 0, peek: null, flare: null, twitch: null, swish: null, pounce: null, paw: null, lounge: false, nod: null, rise: null, stretch: 0, cheer: null, dozing: false });
      H.quat = H.level; H.feeling = c.up > 0.3 ? 'delighted' : c.phase === 'lie' ? (c.clock > 60 ? 'sleepy' : 'content') : 'happy'; P.rest = c; H.rests = c; }
    frame.rest = rest && !rest.meet ? { k: rest.c.phase === 'up' ? 0 : 1, turn: rest.turn, tilt: rest.tilt, seen: rest.c.seen, t: rest.c.phase === 'lie' ? rest.c.t : 0 } : null;
    // its stage, and the wing buds twitching when it's happy: any glad squish sets them going
    if (hatch.squish >= 0.75 && hatch.squish > (hatch.prevSquish || 0) + 0.2) hatch.glad = 1;
    hatch.prevSquish = hatch.squish;
    H.stage = stageOf(garden.hatched); H.glad = hatch.glad || 0;
    H.holding = orchard.carrying ? 'apple' : null;
    // its cushion by the door, the blanket, and the pencil marks on the doorframe (the new one once it's measured)
    frame.cushion = garden.hatched ? { pos: surface(CUSHION.n, CUSHION.rise), quat: basisQuat(CUSHION.n, CUSHION.out), blanket: visit.blanket } : null;
    const marks = doorMarks(garden.hatched).map(m => (m.stage === 'budling' && wakesBigger && !visit.measured ? { ...m, reached: false, date: null } : m));
    const key = marks.map(m => m.stage + (m.reached ? 1 : 0)).join();
    frame.marksChanged = key !== frame.marksKey; frame.marksKey = key; frame.marks = marks;
    frame.morning = visit.morning;
    const A = frame.angler, cold = (typeof HOST === 'undefined' || HOST === 'web') && season === 'winter', held = (angler.fishing || cold && heldAngler === 'room') && heldMoment(heldAngler, angler.bob);
    A.gone = angler.gone; A.fishing = angler.fishing;
    const seat = seatPoint(held ? [D.seats.anglerStart[0] + ROOM.far * (held.clip === 'MakeRoom' ? scoot(held.at) : held.moved ? 1 : 0), D.seats.anglerStart[1]] : angler.seat);
    A.pos = surface(seat); A.quat = basisQuat(seat, facePond(seat));
    const now = held || anglerClip({ room: angler.room, lift: angler.lift, snagged: angler.activity === 'snag' }); A.clip = !A.fishing && now.clip !== 'MakeRoom' ? 'Sit' : now.clip; A.at = now.at;
    A.lap = cold ? lapMoment({ clip: A.clip, at: A.at, t: angler.lap, heeding: angler.heed > 0, held: heldAngler }) : null;
    // he looks round at you while he's talking to you
    A.face = anglerFace(A.clip, A.at); A.talk = angler.talk; A.t = angler.bob; A.yaw = angler.heed > 0 && ['Fish', 'Lift', 'Sit'].includes(A.clip) ? glance(signedAngle(facePond(seat), toward({ n: seat }, player.w.n), seat)) : 0;
    { const g = frame.gardener, G = gardener.S, w = gardener.at(); Object.assign(g, { pos: w.pos, quat: w.quat, clip: G.clip, at: G.at, face: G.face, yaw: G.yaw, talk: G.talk, t: G.bob, eye: gardener.eye }); }
    // the rod: held at the lap, reaching out over the water to the float
    if (!A.fishing) frame.rod = null;
    else {
      const fr = D.frame, grip = surface(at(angler.seat[0] + 0.12, angler.seat[1] - 0.32), 0.42);
      const floatN = at(D.float[0], D.float[1]), floatP = surface(floatN, 0.03 + Math.sin(angler.bob * 1.7) * 0.008);
      const out = tangent(v.sub(floatP, grip), seat), reach = v.norm(v.add(out, v.mul(seat, 0.62 + angler.tip * 2)));
      const tip = v.add(grip, v.mul(reach, 1.65));
      frame.rod = { grip, quat: quatFromY(reach), length: 1.65, tip, float: floatP, floatQuat: basisQuat(floatN, fr.f),
        line: { pos: floatP, quat: quatFromY(v.norm(v.sub(tip, floatP))), length: v.len(v.sub(tip, floatP)) } };
    }
    const lily = at(D.lily[0], D.lily[1]);
    frame.frog = { visible: frog.visible, pos: surface(lily, 0.05), quat: basisQuat(lily, tangent(v.sub(D.at(D.lookSpot[0], D.lookSpot[1]), lily), lily)),
      ahead: tangent(v.sub(D.at(D.lookSpot[0], D.lookSpot[1]), lily), lily), t: visit.time, away: frog.away, sang: visit.time - frog.sangAt,
      puff: 1 + Math.sin((1 - frog.puff) * Math.PI) * (frog.puff > 0 ? 0.9 : 0),
      ripples: frog.ripples.map(r => ({ pos: surface(lily, 0.045), quat: basisQuat(lily, D.frame.f), scale: 0.15 + r * 0.35, alpha: 1 - r / 2.2 })) };
    const fl = clamp((visit.hour - 18.2) / 0.5, 0, 1);
    frame.fireflies = fl <= 0 ? [] : flies.map(f => {
      const a = f.a + visit.time * f.s, x = f.c[0] + Math.cos(a) * f.r * 0.5, z = f.c[1] + Math.sin(a * 1.3) * f.r * 0.4;
      return { pos: surface(at(x, z), f.h + Math.sin(visit.time * 0.9 + f.a) * 0.15), bright: fl * (0.55 + 0.45 * Math.sin(visit.time * 2.1 + f.a * 3)) };
    });
    frame.sky = sky;
    frame.camera = pose;
    // light: from the low sun (or the moon) behind and to one side of the camera
    const hcam = tangent(v.sub(pose.target, pose.pos), player.w.n), right = v.cross(hcam, player.w.n);
    const el = sky.elevation, flat = v.norm(v.add(v.mul(hcam, -0.75), v.mul(right, sky.moonlight ? 0.6 : -0.65)));
    frame.lightDir = v.mul(v.norm(v.add(v.mul(player.w.n, Math.sin(el)), v.mul(flat, Math.cos(el)))), -1);
    frame.focus = surface(player.w.n, 0);
    frame.halos = [
      { pos: surface(D.at(D.lantern[0] - 0.24, D.lantern[1]), D.lantern[2] - 0.12), size: 0.55 },
      { pos: place(COTTAGE_FRAME, -1.3573, 0.4 + 1.48, 3.96), size: 0.45 },
    ];
    Object.assign(frame, birdsong.frame());
    frame.halos.push(frame.lamp, frame.haze);
    // only the residents near enough to matter are drawn and animated (the planet view shows everyone)
    const wide = cam.view === 'planet';
    frame.angler.show = !A.gone && (wide || angler.inView || dist(player.w.n, PLACES.dock) < 9);
    frame.gardener.show = wide || dist(player.w.n, M.n) < 13;
    { const J = juniper.S, w = juniper.at(); Object.assign(frame.juniper, { pos: w.pos, quat: w.quat, clip: J.clip, at: J.at, face: J.face, yaw: J.yaw, talk: J.talk, t: J.bob, eye: juniper.eye, twig: J.twig, gone: J.gone, show: !J.gone && (wide || dist(player.w.n, w.n) < 11) }); }
    frame.birdsong.show = !birdsong.home && (wide || dist(player.w.n, PLACES.hill) < 9);
    frame.weather = { fall: weather.fall, damp: weather.damp, n: player.w.n, show: cam.view !== 'planet' };
    frame.nest = { moment: nestVisit.moment || (heldNest && heldNest !== 'invite' ? (birdsong.home || !MOMENTS[heldNest]?.home ? heldNest : 'out') : birdsong.home || 'out'), strands: strandsOf(garden) };
    frame.button = button.frame(); frame.button.show = frame.birdsong.show;
    frame.orchard = orchard.frame(); frame.player.holding = orchard.held ? 'apple' : null;
    frame.held = ring(); frame.spot = spotMark();
    frame.action = games?.action() || action();
    frame.hour = visit.hour;
  }

  // a drag or a pinch is weighed a little, so the camera leans into a turn and comes to rest instead of twitching with the finger (D-134). While
  // it's on its tripod it doesn't turn at all
  const push = { x: 0, y: 0, z: 0 };
  function turnBy(dt) {
    if (Math.abs(push.x) + Math.abs(push.y) + Math.abs(push.z) < 1e-5 && !settled()) return; const k = 1 - Math.exp(-dt * (reducedMotion ? 30 : 6)), V = VIEWS[cam.view];
    if (rest) { rest.turn = clamp(rest.turn + push.x * k, -0.85, 0.85); rest.tilt = clamp(rest.tilt - push.y * k * 1.6, -0.35, 1.5); for (const a in push) push[a] *= 1 - k; return; }
    if (settled()) { turnSeat(dt, k); for (const a in push) push[a] *= 1 - k; return; }
    if (games?.current?.view) games.current.view=null;
    cam.heading = rotate(tangent(cam.heading, player.w.n), player.w.n, push.x * k); const [low, high] = cam.view === 'planet' ? [0.02, 1.5] : [Math.min(V.pitch, STEADY.low), STEADY.high]; V.pitch = clamp(V.pitch + push.y * k, low, high);
    const lim = cam.view === 'planet' ? [RADIUS * 1.7, RADIUS * 5.7] : [1.2, 9]; V.distance = clamp(V.distance * Math.exp(push.z * k), lim[0], lim[1]); for (const a in push) push[a] *= 1 - k;
  }
  // Only the disposable garden gets these controls. Keep its clock, orchard, player and
  // journal intact when changing a resident's rehearsal or stepping to another landmark.
  function rehearse(c, changes) {
    trial = makeTrial(c.pause);      // any change here starts the comparison over
    if (trial || changes.includes('pause')) { outing = null; Object.assign(hatch, { lie: 0, lieTo: 0, stretch: 0, look: 0, eyesClosedUntil: 0 }); }
    games?.stop();
    if (changes.includes('weather')) { heldWeather = c.weather; weather = makeWeather(); }
    if (changes.includes('gardener')) { heldGardener = c.gardener; gardener = makeGardener(); }
    if (changes.includes('juniper')) { heldJuniper = c.juniper; juniper = makeJuniper(); }
    heldManner = c.manner || ''; putBack(); upAndAbout(); lullRate = c.carry === 'home' ? 3 : 1;
    if (changes.includes('button')) { heldButton = c.button; button = makeButton(); }
    if (changes.includes('angler')) heldAngler = c.angler;
    if (changes.includes('frog')) {
      heldFrog = c.frog;
      Object.assign(frog, { away: -1, hopIn: heldFrog === 'hop' ? 1.5 : 12, croakT: 0, nextCroak: 2.5 });
    }
  }
  function jump(place) {
    games?.stop(); if (rest && !cam.tripod) upAndAbout(); if (carry && !cam.tripod) { putBack(); player.auto = null; }
    if (opening || nestVisit.on || player.mode !== 'free' || player.auto || planting || cam.tripod) return false;
    const { walkerHere, beside, heading } = arrival(place);
    sequence = null;
    outing = null;
    held = null; gazed = null;
    Object.assign(player, { w: walkerHere, speed: 0, lift: 0 });
    Object.assign(cam, VIEWS.wander, { heading, view: 'wander', lastPose: null, shift: null, override: null, blend: 0 });
    if (garden.hatched && !hatch.holding) {
      Object.assign(hatch, { w: walker(beside, walkerHere.f), mode: 'follow', speed: 0, lift: 0, q: null, jump: null, asleep: false, still: false });
    }
    return true;
  }

  return {
    stopGame: games?.stop,
    // a game it has asked you to play, which can be played up close (D-181)
    invite: games && {
      get kind() { return games.current?.kind; },
      offer: () => games.offer() && freeToPlay() ? games.offer() : null,
      claim: token => freeToPlay() && games.claim(token),
      get phase() { return ['stone','copy'].includes(games.current?.kind) ? games.current.phase : ''; }
    },
    ...(garden.pretend ? { rehearse, jump, tryGame(kind) {
      if (!games || !plays() || !jump('dock')) return false;
      return games.tryGame(kind);
    } } : {}),
    /** How each animal is carried, by age and family (carry-clips.js). Nobody's picked up until it's here */
    set carryMoves(m) { moves = m; }, get carryMoves() { return moves; },
    /** What's in your arms, or null */ get carrying() { return carry; }, get canCarry() { return canLift(); }, tryCarry,
    /** The two of you in the grass, or null */ get resting() { return rest; }, get canRest() { return canRest(); }, tryRest, get canBrush() { return canBrush(); }, claimBrush, tryBrush, get brushing() { return brushing; }, set manner(m) { heldManner = m || ''; }, set neck(deg) { neck = deg; }, putUp: upAndAbout,
    comeOut, bedtime, turnIn, get rooms() { return rooms; }, set tripod(on) { if (on) games?.stop(); cam.tripod = on; if (on) push.x = push.y = push.z = 0; }, get tripod() { return cam.tripod || null; },
    resetFollow() { outing = null; },
    /** The Test room's comparison (makeTrial in together.js), or null. hold: its panel is open over the little one, so the count waits */
    get trial() { return trial; }, holdTrial(on) { trialHeld = on; },
    update, tap, act, strollTo, targets, events, garden, flowerBed,
    get opening() { return opening; }, get egg() { return egg; }, get kin() { return kin; },
    get frame() { return frame; }, get gardener() { return gardener; }, get juniper() { return juniper; },
    get visit() { return visit; },
    get player() { return player; },
    get camera() { return cam; },
    setView(name) { if (player.mode !== 'sitting' && !nestVisit.on) letGo(); if (player.mode !== 'sitting' && !nestVisit.on) cam.view = cam.view === name ? 'wander' : name; return cam.view; },
    /** Standing still, you turn to look at pos (the camera), or back the way you were facing. Gives whether you can: not sitting down, or on the move */
    gaze(pos, dt) {
      if (player.mode !== 'free' || player.auto || player.speed > 0.01) { gazed = null; return player.mode === 'free'; }
      if (pos) { gazed ||= player.w.f; turnToward(player.w, tangent(v.sub(pos, v.mul(player.w.n, RADIUS)), player.w.n), dt * 5); }
      else if (gazed) { const was = tangent(gazed, player.w.n); turnToward(player.w, was, dt * 5); if (v.dot(was, player.w.f) > 0.9999) gazed = null; } return true;
    },
    turnCamera(dx, dy) {
      if (onCard || cam.tripod) return; if (settled()) lookRound(); if (held) { held.wait = 0.7; held.step = false; } cam.walked = 0; push.x += dx; push.y += dy;
    },
    zoom(f) { if (!cam.tripod) push.z += Math.log(f); },
    // for the scripted performance test: walk toward a place at full push
    // (once at the dock, on round the jetty-side shore, where the path meets the pond, and up to the hill)
    testHeading: () => {
      if (!visit.testLeg) visit.testLeg = 'dock';
      const shore = at(2.95, -1.9);
      if (visit.testLeg === 'dock' && dist(player.w.n, PLACES.dock) < 3) visit.testLeg = 'shore';
      if (visit.testLeg === 'shore' && dist(player.w.n, shore) < 0.6) visit.testLeg = 'hill';
      return toward(player.w, visit.testLeg === 'dock' ? PLACES.dock : visit.testLeg === 'shore' ? shore : PLACES.hill);
    },
    birdsong, orchard, get button() { return button; }, speak, spoken, nestVisit, letGo, rodAt(grip, tip) { rodSeen = { grip, tip }; },
    // Photo uses the same hold and view limits, skipping the entire simulation while time is held.
    ...(typeof HOST === 'undefined' || HOST === 'web' ? {
      photoHold(id) { if (holdable(id)) takeHold(id); },
      reframe(dt) {
        if (cam.tripod) return cam.tripod;
        turnBy(dt); stepHold(dt);
        const goal = VIEWS[cam.view];
        for (const key of ['distance','pitch','lift']) cam[key] += (goal[key]-cam[key])*Math.min(1,dt*3.5);
        const pose = frameCamera(dt);
        fadeTrees(pose,dt);
        return pose;
      },
    } : {}),
    /** Who or what the camera has hold of, by the name it's tapped by, or null */
    get held() { return held?.id || null; },
    get stage() { return stageOf(garden.hatched); },
    debug: { get outing() { return outing; }, talkFrom: (side, far) => { talk0.side = side; talk0.far = far; }, get talkSide() { return talk0.side; }, get seat() { return seat; }, faces: () => sitters(), get hold() { return held; }, OPENING_VIEW, player, hatch, angler, frog, visit, cam, birdsong, orchard, offers: () => personalChoices(), quirk: kind => { visit.pagesFound = 0; startQuirk(kind); }, respond: () => { if (hatch.q) hatch.q.t = Math.max(hatch.q.t, 1); respondQuirk(); }, setHour: h => { visit.hour = h; }, teleport: n => { player.w.n = v.norm(n); } },
  };
}
