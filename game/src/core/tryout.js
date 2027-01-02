import { residents, animals, contours, stages } from './hearthspeech.js';
// The test room (founder direction, December 22, 2026): any hatchling, stage, season, light or evening, chosen
// from a list and played in a pretend garden. It is for play testing only (build.mjs --players keeps it shut).
// A pretend garden is a real garden record with two invented charts, found so that they really do give the
// chosen looks; that way the Look Closer notes, Our chart and the Bond Book all agree with what is on screen.
// The founder's own garden is never opened, changed or saved from here (main.js keeps it in memory only).
// Engine-free.
import { mercury } from './rug.js';
import { elements, elementOf, signOf, ELEMENTS, PLANETS, CHART_VERSION } from './chart.js';
import { inherit, FAMILIES, STAR_COLOURS } from './hatching.js';
import { traits, profileOf, MARK_OF, VENUS_SHAPE, SPOTS } from './traits.js';
import { quirksOf, WHERE, KIND_OF } from './quirks.js';
import { HATCHLING } from './content.js';
import { moonAge } from './sky.js';
import { newGarden } from './save.js';
import { expressions } from './expressions.mjs';
import { MOST_STRANDS } from './nest.js';
import { NEIGHBOURS } from './faraway.js';
import { SKINS, HAIR, HAIR_COLOURS, OUTFITS } from './you.js';
import { FACE as LOOKS_OF_FACE, readDressing } from './dressing.js';

const cap = s => s[0].toUpperCase() + s.slice(1);
const COLOR = { fire: 'Peach', earth: 'Sage', air: 'Butter yellow', water: 'Lavender' };
const MARK = { blush: 'Rosy blush', freckles: 'Freckles', spots: 'Spots on the crown', crescent: 'Gold crescent' };
const EAR = { teardrop: 'Teardrops', sprig: 'Leafy sprig', scallops: 'Scallops', waves: 'Waves' };
const SPOT = { step: 'Cottage step', jetty: 'End of the jetty', bench: 'Dock bench', hilltop: 'Hilltop', chair: 'Mrs. Birdsong’s chair', orchard: 'Orchard' };
const HABIT = { showoff: 'Showing off', circles: 'Turning in circles', pounce: 'Pouncing', zoomies: 'Zoomies', preen: 'Preening', chatter: 'Chatting to the frog',
  tiptoe: 'Tiptoeing', stillness: 'Sitting still', staring: 'Staring at the water', digging: 'Digging' };
const FACE = { neutral: 'Calm', upset: 'Pouty' };
const flip = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [x, k]));
const ELEMENT_OF_MARK = flip(MARK_OF), ELEMENT_OF_SHAPE = flip(VENUS_SHAPE), ELEMENT_OF_FAMILY = flip(FAMILIES);

// every choice the room offers, in order: [value, label]; the first is the default
const list = o => Object.entries(o);
export const CHOICES = {
  speaker: ['Voice', [...residents, ...animals].map(k => [k, k === 'birdsong' ? 'Mrs. Birdsong' : cap(k)])],
  feeling: ['Feeling', Object.keys(contours).map(k => [k, cap(k)])],
  callAge: ['Call', Object.keys(stages).map(k => [k, cap(k)])],
  skin: ['Your skin', SKINS.map(s => [s.key, s.label])],
  hair: ['Your hair', HAIR.map(h => [h.key, h.label])],
  haircolour: ['Your hair colour', HAIR_COLOURS.map(c => [c.key, c.label])],
  outfit: ['Your clothes', OUTFITS.map(o => [o.key, o.label])],
  // the single page has no room for any of these
  ...(typeof HOST === 'undefined' || HOST === 'web' ? { brow: ['Your brows', Object.entries(LOOKS_OF_FACE.brow)], freckles: ['Your freckles', Object.entries(LOOKS_OF_FACE.freckles)], beautyMark: ['Your beauty mark', Object.entries(LOOKS_OF_FACE.beautyMark)],
    rug: ['Rug play', [['','From the charts'],['ordinary','Copycat'],['cheat','Extra tap'],['quiet','No Mercury contact'],['interrupt','Interruption'],['sleep','Sleep']]],
    introductions: ['Introductions', [['','Ordinary garden'], ['first','First meeting, remember in this tab'], ['known','Already introduced']]],
    dressing: ['Getting dressed', [['', 'Go straight to the garden'], ['new', 'Just after the births'], ['half', 'Coming back half-way through'], ['older', 'A garden from before it']]] } : {}),
  pose: ['Your pose', [['', 'Whatever the moment brings'], ['Idle', 'Standing'], ['Walk', 'Walking in place'], ['Jog', 'Running in place'], ['Greeting', 'Waving'], ['Sit', 'Sitting down'], ['KneelDown', 'Kneeling down'], ['Plant', 'Planting']]],
  hands: ['Your hands', [['', 'Whatever the moment brings'], ['open', 'Open and empty'], ['hold', 'Holding an apple'], ['repeat', 'Closing and letting go, over and over']]],
  family: ['Animal', ['axolotl', 'bunny', 'fox', 'bear'].map(f => [f, cap(f)])],
  age: ['Age', [['hatchling', 'Hatchling'], ['budling', 'Budling'], ['egg', 'Egg, about to hatch'], ['sleepy', 'Hatchling, ready to grow up'], ['waking', 'The morning it wakes up bigger']]],
  ...(typeof HOST==='undefined'||HOST==='web'?{pebble:['Close play', [['','Compare…'],['garden','Garden'],['close','Close'],['natural','Natural']]], closeGame:['Which close game', [['stone','Pebble'],['copy','Copycat']]]}:{}),
  ...(typeof HOST === 'undefined' || HOST === 'web' ? { carry: ['Carrying them', [['', 'Whenever you choose'], ['lift', 'Picked up, held and put down'], ['home', 'Asleep, ready to carry home'], ['big', 'Too big']]],
    affection: ['Time together', [['', 'Whenever you choose'], ['lie', 'Lying in the grass'], ['brush', 'Being brushed']]],
    manner: ['How it takes a brushing', [['', 'The way its habits say'], ['melts', 'Goes soft'], ['proud', 'Shows off'], ['ticklish', 'Ticklish'], ['plays', 'Would rather play']]] } : {}),
  pause: ['When you stop', [['', 'Natural'], ['investigate', 'Take a look'], ['rest', 'Rest nearby'], ['quiet', 'Stay quietly']]],
  mood: ['Face', [['', 'Whatever the moment brings'], ...Object.keys(expressions.companion).map(k => [k, FACE[k] || cap(k)])]],
  move: ['Movement', [['', 'Whatever the moment brings'], ['cheer', 'Happy hop'], ['rock', 'Slow wiggle'], ['stretch', 'Stretch and yawn'], ['paw', 'Patting with a paw'], ['lounge', 'Settling down where it is'], ['pounce', 'Pouncing'], ['swish', 'Sweeping its tail'], ...(typeof HOST === 'undefined' || HOST === 'web' ? [['peek', 'Looking back at its buds'], ['carry', 'Up, with something to carry'], ['tall', 'Stepping high'], ['twitch', 'Flicking its ears'], ['flare', 'Spreading its frills'], ['paddle', 'Paddling in place, by the dock']] : [])]],
  coatA: ['First colour', list(COLOR)], coatB: ['Second colour', [...list(COLOR)].reverse()],
  markA: ['First Moon mark', list(MARK)], markB: ['Second Moon mark', [...list(MARK)].reverse()],
  earA: ['Left ear pattern', list(EAR)], earB: ['Right ear pattern', [...list(EAR)].reverse()],
  tail: ['Tail', [['curl', 'Curls up'], ['sweep', 'Long and sweeping'], ['short', 'Short and sweet']]],
  spot: ['Favourite spot', list(SPOT)],
  season: ['Season', [['spring', 'Spring'], ['summer', 'Summer'], ['autumn', 'Autumn'], ['winter', 'Winter'], ['festival', 'Winter, with the December decorations']]],
  light: ['Light', [['afternoon', 'Late afternoon'], ['noon', 'Noon'], ['sunset', 'Sunset'], ['dusk', 'Dusk'], ['night', 'Night'], ['morning', 'Morning']]],
  clock: ['Time', [['hold', 'Hold the light still'], ['pass', 'Let the evening pass']]],
  moon: ['Moon', [['half', 'Half Moon'], ['crescent', 'Crescent'], ['full', 'Full Moon'], ['none', 'No Moon']]],
  weather: ['Weather', [['', 'Whatever the day brings'], ['dry', 'Dry'], ['wet', 'Rain, or snow in winter']]],
  neighbour: ['The near planet', [['', 'Whoever’s turn it is'], ...NEIGHBOURS.map(k => [k, cap(k)])]],
  pair: ['The two stars', [['', 'However your charts have them'], ['leaning', 'Leaning together'], ['across', 'Gazing across the sky'], ['back', 'Back to back'], ['easy', 'Easy company'], ['turns', 'Taking turns to wink']]],
  wonder: ['The first small wonder', [['', 'Whatever the night brings'], ['star', 'A big shooting star'], ['shower', 'A shower of stars'], ['thread', 'Stars sewn together'], ['wake', 'Everybody wakes']]],
  sleepers: ['Who’s awake up there', [['', 'Whatever the night brings'], ['eye', 'The near planet opens an eye'], ['asleep', 'Everyone’s asleep']]],
  passing: ['Passing by', [['', 'Whatever the night brings'], ['nothing', 'Nobody'], ['post', 'The Starpost'], ['comet', 'The comet']]],
  nest: ['The Nest', [['', 'Whatever the moment brings'], ['reading', 'Reading indoors, in the rain or snow'], ['asked', 'The window lit, the evening she’s asked you in'], ['open', 'The door opening'], ['goodnight', 'The door opening again, as you leave'], ['invite', 'She asks you in: talk to her in her chair']]],
  marmalade: ['Marmalade', [['', 'Only after she’s had you in'], ['both', 'On your sleeve and its face'], ['little', 'Only on its face'], ['you', 'Only on your sleeve']]],
  house: ['The cottage', [['', 'Whatever the hour brings'], ['arrival', 'The door standing open']]],
  ...(typeof HOST === 'undefined' || HOST === 'web' ? { door: ['The door’s two stars', [['', 'Whenever you choose'], ['look', 'Close to the door'], ['open', 'The door opening and shutting'], ['dark', 'Coming home after dark']]],
    tea: ['Making tea', [['', 'Whenever you choose'], ['make', 'Pour it yourself'], ['easy', 'The easy pour'], ['leave', 'Changing your mind'], ['quiet', 'With less motion'], ['look', 'The new things in the room']]] } : {}),
  mailbox: ['The Starpost', [['', 'Nothing in it'], ['waiting', 'Flag up, a letter waiting'], ['open', 'Its door open, and the letter in it']]],
  cupboard: ['The little cupboard', [['', 'Shut'], ['open', 'Open']]],
  planting: ['Plant a seed', [['', 'Show the sample flowers'], ['fast', 'Grow in 68 seconds'], ['double', 'Double bloom in 68 seconds']]],
  plots: ['What’s growing in it', [['full', 'Nearly every plot'], ['half', 'About half of them'], ['sparse', 'A few'], ['empty', 'Bare soil']]],
  growth: ['How grown they are', [['', 'All sorts'], ['1', 'Just planted'], ['2', 'Two leaves'], ['3', 'A thread of colour'], ['4', 'In bloom'], ['5', 'Two on one stem']]],
  gardenMotion: ['How they move', [['sway', 'Swaying a little'], ['open', 'Buds opening, over and over'], ['settle', 'Soil settling over a new seed, over and over']]],
  strands: ['Friends’ yarn in its roof', Array.from({ length: MOST_STRANDS + 1 }, (_, n) => [String(n), n ? n + (n > 1 ? ' strands' : ' strand') : 'None yet'])],
  evening: ['Evening', [['first', 'The very first'], ['pause', 'Later: Angler resting, Mrs. Birdsong knitting'], ['snag', 'Later: Angler’s line snagged, Mrs. Birdsong reading']]],
  gardener: ['The Gardener', [['', 'Whatever the moment brings'], ['dig', 'Turning the soil'], ['down', 'Kneeling down and getting up'], ['water', 'Watering'], ['tray', 'With the seed tray'], ['sit', 'Sitting down on the wall'], ['rest', 'Resting on the wall'], ['consider', 'Deciding something unimportant'], ['greet', 'Waving to you'], ['walk', 'Walking round the garden']]],
  gardenerface: ['Their face', [['', 'Whatever the moment brings'], ['gPleased', 'Pleased'], ['gWrong', 'That shouldn’t work'], ['gRather', 'I rather like it'], ['gShy', 'Shy'], ['gColour', 'A good colour'], ['gCome', 'Come and look'], ['gDoubt', 'Doubt'], ['gAgain', 'Looking again'], ['gDelight', 'Delight'], ['gWelcome', 'Welcome'], ['gFlustered', 'Flustered'], ['gRest', 'A quiet rest']]],
  juniper: ['Juniper', [['', 'Whatever the hour brings'], ['stand', 'Standing about'], ['open', 'Arms a little open'], ['wave', 'A whole-arm wave'], ['count', 'Counting at the basket'], ['pockets', 'Patting their pockets'], ['pencil', 'Finding the pencil'], ['branches', 'Looking at the branches'], ['apple', 'After a runaway apple'], ['walk', 'Between home and the basket']]],
  juniperface: ['Their face', [['', 'Whatever the moment brings'], ['neutral', 'Orchard neutral'], ['jHello', 'Whole-hearted hello'], ['jTwentyFour', 'Twenty-four'], ['jWhere', 'Where was I?'], ['jButton', 'Was it Button?'], ['jPencil', 'The pencil!'], ['jRemembered', 'You remembered?'], ['jSmall', 'A small smile'], ['jUnsure', 'Not sure about that'], ['jDelight', 'Quiet delight'], ['jSilently', 'Counting, silently'], ['jListening', 'Still and listening']]],
  angler: ['The Angler', [['', 'Whatever the moment brings'], ['fish', 'Watching the float'], ['lift', 'Lifting the rod tip'], ['room', 'Making room'], ['snag', 'Working the line off a button'],
    ...(typeof HOST === 'undefined' || HOST === 'web' ? [['lapRest', 'Winter: hands resting on the line'], ['lapGather', 'Winter: gathering it up'], ['lapGuide', 'Winter: guiding it through'], ['lapLay', 'Winter: laying it down'], ['lapUp', 'Winter: looking up']] : [])]],
  bird: ['Mrs. Birdsong', [['', 'Whatever the moment brings'], ['glad', 'Glad you came'], ['doubt', 'A doubtful alibi'], ['finish', 'Letting you finish'], ['laugh', 'Private laugh'], ['interrupt', 'About to interrupt, finger up'], ['letFinish', 'Finger up, then slowly down'], ['mend', 'Turning her cuff to see the mend'], ['listen', 'Listening over her glasses'], ['aloud', 'Reading aloud'], ['cuffOut', 'The mend worn facing out'], ['Hat', 'Straightening her hat'], ['Greeting', 'A little wave']]],
  button: ['Button', [['', 'Whatever the moment brings'], ['hat', 'Staying on her hat'], ['tucked', 'One foot tucked up'], ['asleep', 'Asleep'], ['pebble', 'With his pebble'], ['chair', 'On the empty chair'], ['found', 'Turning his pebble over'], ['again', 'Chasing his pebble'], ['room', 'Making room for you'], ['flying', 'Flying from place to place']]],
  frog: ['The pond frog', [['', 'Whatever the moment brings'], ['still', 'Sitting still'], ['croak', 'Croaking'], ['hop', 'Hopping off its lily and back']]],
  talk: ['What Mrs. Birdsong says', [['', 'Whatever the moment brings'], ['long', 'Her longest story'], ['three', 'Three questions to choose from']]],
  words: ['Size of the words when someone talks', [['', 'The same as your phone'], ['large', 'Large'], ['largest', 'Largest']]],
  arrive: ['When you arrive', [['doorstep', 'It’s asleep on the doormat'], ['bench', 'It’s on the Angler’s bench'], ['reeds', 'It’s down by the reeds']]],
  pages: ['Bond Book', [['none', 'No habits found'], ['some', 'One habit found'], ['all', 'Every habit found']]],
  habit: ['Habit to see', [['', 'Whichever comes'], ...Object.keys(WHERE).map(k => [k, HABIT[k]])]],
  place: ['Start', [['garden', 'In the garden'], ['closer', 'Looking closer at it'], ['you', 'Looking closer at yourself'], ['doorstep', 'Outside the Cottage'], ['moongarden', 'Beside the Moon Garden'], ['orchard', 'In the orchard'], ['cottage', 'Inside the Cottage'], ['bed', 'Going to bed in the Cottage'], ['dock', 'On the path to the Angler’s dock'], ['hill', 'Up the hill with Mrs. Birdsong'], ['nest', 'Outside the Nest'], ['faraway', 'Looking at the planet from far away'], ['spruce', 'By the old Mitten Spruce, where it naps in the hollow']]],
};
export const LOOKS = ['coatA', 'coatB', 'markA', 'markB', 'earA', 'earB', 'tail', 'spot'];      // what makes one little one look different from another
export const GROUPS = [
  ['Where and when', ['place', 'season', 'weather', 'light', 'clock', 'moon', 'evening']],
  ['You', ['skin', 'hair', 'haircolour', 'outfit', ...(typeof HOST === 'undefined' || HOST === 'web' ? ['brow', 'freckles', 'beautyMark', 'dressing'] : []), 'pose', 'hands']],
  ['The little one', ['family', 'age', 'mood', 'move', 'pause', ...(typeof HOST==='undefined'||HOST==='web'?['carry','affection','manner','pebble','closeGame']:[]), 'arrive', 'pages', 'habit']],
  ['How it looks', LOOKS],
  ['The Moon Garden', ['planting', 'plots', 'growth', 'gardenMotion', 'gardener', 'gardenerface']],
  ['The orchard', ['juniper', 'juniperface']],
  ['The dock and the hill', ['angler', 'frog', 'bird', 'button', 'talk', ...(typeof HOST === 'undefined' || HOST === 'web' ? ['introductions'] : [])]],
  ['The cottage', [...(typeof HOST === 'undefined' || HOST === 'web' ? ['rug', 'door', 'tea'] : []), 'house', 'mailbox', 'cupboard']],
  ['The Nest', ['nest', 'marmalade', 'strands']],
  ['From far away', ['neighbour', 'pair', 'sleepers', 'passing', 'wonder']],
  ['Voices and words', ['speaker', 'feeling', 'callAge', 'words']],
];

// anything missing or unknown falls back to the default, so an old saved choice can never break the room

export function cleanChoices(c) {
  return Object.fromEntries(Object.entries(CHOICES).map(([k, [, options]]) => [k, options.some(([x]) => x === c?.[k]) ? c[k] : options[0][0]]));
}
// Two people with the same strongest element always hatch that element's animal, so for any other animal the
// second color gives way to the animal's own. Returns the choices as the game can really make them, and why.
export const MOVES = { axolotl: ['cheer', 'rock', 'stretch'], bear: ['cheer', 'rock', 'stretch', 'paw', 'lounge'], fox: ['cheer', 'stretch', 'pounce', 'swish'] };   // who has moves of their own to choose
/** What this animal can be asked for at the age it is. Once he's grown (2.12) the bear has two more, and the axolotl has his own instead of her hop; the fox has three more */
export const movesOf = c => {
  if ((typeof HOST === 'undefined' || HOST === 'web') && c.age === 'budling') { if (c.family === 'bear') return [...MOVES.bear, 'peek', 'carry']; if (c.family === 'fox') return [...MOVES.fox, 'peek', 'carry', 'tall']; if (c.family === 'bunny') return ['cheer', 'stretch', 'twitch', 'lounge', 'peek', 'carry', 'tall']; if (c.family === 'axolotl') return ['rock', 'stretch', 'flare', 'peek', 'carry', 'paddle']; }
  return MOVES[c.family];
};
export const walkingPairs = ['bunny', 'fox', 'bear', 'axolotl'].flatMap(family =>
  ['hatchling', 'budling'].map(age => ({ family, age, mood: '', move: '', pose: '' })));
// What the Test room says while you compare what it does when you stop (Walking together B): now, and what you should be seeing
const LIES = { bear: 'Lying flat on its tummy with its eyes closed', bunny: 'Paws tucked in, like a loaf', fox: 'Curled up with its eyes closed' };
const LOOKS_IN = { bear: 'a pat at the ground with its paw', fox: 'down in front, a wiggle and a pounce', axolotl: 'its frills spread wide', bunny: 'a flick of one ear and then the other' };
const FLAT = 'Lying down with its eyes closed';
/** trial: makeTrial in together.js; c: the choices */
export function NEARBY(trial, c) {
  const { choice, state, left } = trial, it = FAMILY_NAME[c.family], name = CHOICES.pause[1].find(([k]) => k === choice)[1];
  const down = c.family !== 'bunny' || c.age === 'budling' ? LIES[c.family] || FLAT : FLAT;
  switch (state) {
    case 'waiting': return 'The ' + it + ' is coming to stand beside you. Stay where you are.';
    case 'ready': return name + ' starts in ' + Math.max(1, Math.ceil(left)) + '. Stand still.';
    case 'search': case 'approach': return choice === 'rest' ? 'Walking to a spot it likes.' : 'Off for a look, a few steps from you.';
    case 'dwell': return c.age === 'budling' ? 'A sniff, then ' + LOOKS_IN[c.family] + ', then a look at you.' : 'Nose down for a sniff, then up for a look at you. Another sniff, and a look about.';
    case 'settle': return c.family === 'bear' ? 'Turning round, and sitting back.' : 'Turning round to face you.';
    case 'rest': return down + '. It stays down about ten seconds.';
    case 'rise': return 'Getting up again.';
    case 'return': return 'Walking back to where it was.';
    case 'quiet': return 'Staying put on purpose. It breathes and blinks, and doesn’t walk off or lie down.';
    case 'left': return 'You walked off, so it stopped and came along. Stand still to start over.';
    case 'framed': return 'You’re taking a picture, so it’s holding still on purpose. It starts over when you’re done.';
    case 'busy': return 'Something else has its attention, so this can’t start yet. Finish that, then tap Again.';
    case 'blocked': return 'There isn’t clear ground here for this. Tap Again to go back to the cottage path.';
    default: return choice === 'quiet' ? 'Done. It stayed put, and that’s right.' : choice === 'rest' ? 'Done. It settled down, got up and came back.' : 'Done. It went off, had a sniff and a look about, and came back.';
  }
}
// What the Test room says while you carry one about (2.16): what's happening now, and what to look at
const HELD = { bear: 'Hugged to your chest, a hand on each side.', fox: 'Round your neck, face on your left shoulder, tail behind.', bunny: 'Chin on your shoulder, watching where you’ve been.', axolotl: 'In both hands, sliding a little.' };
/** What to look for on the Quiet controls and walking checklist (2.22). step: which one. s: how many times each thing has been tried. now: this moment */
export function CONTROLS(step, s, now = {}) {
  if (step === 0) return !s.tools ? 'Tap Toolbox.' : !s.shut ? 'Tap it again, or tap the garden, and it shuts.' : !s.chart ? 'Now Our chart.' : !s.bond ? 'Now Bond book.' : !s.door ? 'Now the door.' : 'That’s all of them. Come back out when you’re ready.';
  if (step === 1) return !s.walk ? 'Tap the grass, a good way off.' : !s.again ? now.walking ? 'On your way. Tap somewhere else.' : 'You’re there. Go further, and change your mind on the way.' : !s.stick ? now.walking ? 'The new place wins. Now push the circle.' : 'Tap the grass once more, and push the circle on the way.' : 'It’s yours again. Is your little one keeping up?';
  if (step === 2) return !s.jetty ? now.walking ? 'Off you go.' : 'Tap the far end of the planks.' : !s.nowhere ? 'Now tap the water, and the sky.' : 'No walk, no mark and no sound. Just as it should be.';
  return !s.photo ? 'Toolbox, then Photo. Tap the grass, and you should stay put.' : !s.hushed ? 'Done, then Toolbox, then Garden. Sounds off, Reduce motion on. Tap the grass.' : 'A still mark, and no sound. That’s everything.';
}
// Pretend pairs for the two stars on the cottage door (3.2). Each is a fresh pair of charts, worked out like any other choice here. The second
// has the first one's colours and another pattern, and the third has them the other way up
const pair = (label, coatA, coatB, more) => [label, { family: 'axolotl', age: 'hatchling', coatA, coatB, markA: 'blush', markB: 'crescent', earA: 'teardrop', earB: 'waves', tail: 'curl', spot: 'step', ...more }];
export const DOOR_PAIRS = typeof HOST === 'undefined' || HOST === 'web' ? [
  pair('Peach over sage', 'fire', 'earth'), pair('Peach over sage, another pattern', 'fire', 'earth', { spot: 'jetty' }), pair('Sage over peach', 'earth', 'fire'),
  pair('Butter yellow over lavender', 'air', 'water', { tail: 'sweep' }), pair('Lavender over lavender', 'water', 'water'),
] : [];
const POINT = ['top', 'upper left', 'lower left', 'lower right', 'upper right'];
/** s: { here, ready, emblem, swing, done, indoors, been }; c: the choices. What the card by the door says */
export function DOOR(s, c) {
  if (!s.ready) return s.here ? 'Just a moment…' : 'The cottage is on its way.';
  if (c.door === 'open') return s.done ? 'Shut again. Tap Again to see it once more.' : s.swing > 0.98 ? 'Wide open.' : s.swing > 0.02 ? 'There it goes.' : 'Watch the door.';
  if (c.door === 'dark') return s.indoors ? 'You’re home. Go back outside when you’re ready.' : s.been ? 'Home, and out again. Are they the same two stars?' : 'Tap the door to go in.';
  if (!s.emblem) return 'Both stars are plain gold.';
  const dye = hex => COLOR[ELEMENTS.find(k => STAR_COLOURS[k] === hex)], { upper, lower, facet } = s.emblem;
  return `${dye(upper)} above, ${dye(lower).toLowerCase()} below. ` + (facet === null ? 'No point is brighter than the rest.' : `The big star’s ${POINT[facet]} point is the bright one, and the small star mirrors it.`);
}
// The cottage's last fittings (3.3), each from somewhere you can see it properly. In the camera's own terms (stage.js)
export const FITTINGS = typeof HOST === 'undefined' || HOST === 'web' ? [
  { says: 'A basket of logs by the stove.', at: [-0.49, 0.30, -2.42], yaw: 12, pitch: 38, fit: [1.5, 1.3] },
  { says: 'An empty shelf of your own, over your bed.', at: [-1.2, 2.95, -2.2], yaw: 0, pitch: 12, fit: [2.2, 1.7] },
  { says: 'And one over the other bed.', at: [1.2, 2.95, -2.2], yaw: 0, pitch: 12, fit: [2.2, 1.7] },
  { says: 'A letter board by the reading lamp, with nothing on it yet.', at: [-2.95, 1.6, 1.15], yaw: 50, pitch: 8, fit: [1.7, 1.6] },
] : [];
/** s: { here, nook, step, floor, bed, made, left, thing }; c: the choices. What the card says while you make tea */
export function TEATIME(s, c) {
  if (!s.here) return 'Tap Again to go back inside.';
  if (c.tea === 'look') return s.nook === 'fitting' ? FITTINGS[s.thing].says : 'Have a look round, or tap Next thing.';
  if (s.step === 'walk') return 'Walking over to the table.';
  if (s.step === 'pour') return c.tea === 'make' ? 'Hold the ring until it’s gold all the way round. Let go and start again if you like.' : c.tea === 'leave' ? 'Pour a little, then tap Step back.' : s.poured > 0 ? 'Here it comes.' : 'Tap Pour it for me.';
  if (s.step === 'ready') return c.tea === 'quiet' ? 'The steam hangs still. Can you still tell it’s ready?' : c.tea === 'leave' ? 'That’s a whole cup. Tap Again, and step back sooner.' : 'Steam from the cup. Tap Step back when you’ve seen it.';
  if (c.tea === 'leave' && s.left) return s.floor === 'loft' || s.bed ? 'Up you got. That’s everything here.' : 'All cleared away. Now go past the little bed and up to yours.';
  if (s.made) return 'That’s tea. Tap Again, or Next check.';
  return s.nook === 'kitchen' ? 'Tap Make tea.' : 'Double tap the little table on the left.';
}
/** s: { phase, t, walking, drowse, asleep, auto, indoors, nap, done }; c: the choices */
export function CARRIED(s, c) {
  const it = 'The ' + FAMILY_NAME[c.family], home = c.carry === 'home';
  if (s.nap) return 'In its own bed, having a nap. Tap Wake it gently, go back outside, or tap Again.';
  switch (s.phase) {
    case 'walkup': return 'Going over to it.';
    case 'meet': return it + ' is coming round in front of you.';
    case 'pickup': return s.t < 1.2 ? 'Down you go.' : 'Both hands on, and up it comes.';
    case 'try': return s.t < 2.2 ? 'Both hands on. Up you go.' : s.t < 3.7 ? 'Only the front half leaves the ground.' : 'Gently back down.';
    case 'putdown': return s.indoors ? 'Down it goes, into the middle of its bed.' : 'Gently back down.';
    case 'letgo': return 'Letting go.';
    case 'held':
      if (s.auto) return s.indoors ? 'Across to its own bed by the stairs.' : 'Walking all the way back by yourself. Steer off if you like, then tap Carry home again.';
      if (s.asleep) return s.indoors ? 'Tap Tuck it in.' : 'Fast asleep. Tap Carry home, or walk on with it.';
      if (s.walking) return s.drowse > 0.1 ? 'Getting heavy. Its eyes are closing.' : 'Walk, turn and stop. Do your hands stay on it, and does your hair lie against it?';
      return HELD[c.family] + (home ? '' : ' Turn the view, then walk about. Put down when you’re ready.');
    default: return !s.done ? 'Tap Again to start.' : c.carry === 'big' ? 'That’s all of it that leaves the ground. Tap Again, or Next animal.' : 'Back on its own feet. Tap Again, or Next animal.';
  }
}
// ...and while you lie in the grass or brush it (2.15)
const LIKES = { bear: 'its tummy', fox: 'its cheeks', bunny: 'the top of its head', axolotl: 'its frills' };
/** s: { phase, seen, part, moth, offered, done }. phase is meet, down, lie or up in the grass, and entering or ready with the brush; c: the choices */
export function TOGETHER(s, c) {
  const it = FAMILY_NAME[c.family];
  switch (s.phase) {
    case 'meet': return 'The ' + it + ' is coming round beside you.';
    case 'down': return 'Down you both go.';
    case 'lie': return 'Lying back. Drag to look about. Get up whenever you like.';
    case 'up': return 'Up you both get.';
    case 'entering': return 'Getting the brush…';
    case 'ready': case 'replying':
      if (s.moth === 'up') return 'It’s watching the butterfly.'; if (s.moth === 'down') return 'Keeping very still for it.';
      if (c.manner === 'plays') return 'Brush it if you can. A butterfly’s on its way.';
      return 'Brush it all over. The ' + it + ' likes ' + LIKES[c.family] + ' best.';
    default: return s.done ? 'All done. Tap Again, or Next animal.' : 'Tap Again to start.';
  }
}
const FAMILY_NAME = { bunny: 'Bunny', fox: 'Fox', bear: 'Bear', axolotl: 'Axolotl' };
export const PLAYERS = ['bear', 'axolotl', 'fox', 'bunny'];   // who goes on playing once they're grown (2.12)
/** ...and which garden games */
export const gamesFor = c => Object.entries(GARDEN_GAMES).filter(([k]) => c.age === 'hatchling' || c.age === 'budling' && PLAYERS.includes(c.family) && (k !== 'step' || c.family === 'fox' || c.family === 'bunny'));
export function settle(c) {
  const out = cleanChoices(c), own = ELEMENT_OF_FAMILY[out.family];
  if (typeof HOST === 'undefined' || HOST === 'web') { if (out.dressing === 'older') { if (['egg', 'waking'].includes(out.age)) out.age = 'hatchling'; } else if (out.dressing) out.age = 'egg'; }      // you get dressed before the egg, except in a garden that had none of this
  if (out.carry) out.affection = ''; if (out.affection && !['hatchling', 'budling'].includes(out.age)) out.age = 'hatchling';
  if (out.carry) out.age = out.carry === 'big' ? 'budling' : 'hatchling';
  if (out.move && !movesOf(out)?.includes(out.move)) out.move = '';
  if (out.coatA !== out.coatB || out.coatA === own) return { choices: out, note: '' };
  const kin = FAMILIES[out.coatA];
  return { choices: { ...out, coatB: own }, note: `Two people who both bring ${COLOR[out.coatA].toLowerCase()} always hatch ${kin === 'axolotl' ? 'an' : 'a'} ${kin}, so this ${out.family} has ${COLOR[own].toLowerCase()} as its second colour.` };
}
// the room opens on the founder's own little one, so one thing can be changed at a time
export function choicesFrom(garden) {
  if (!garden?.charts?.a || !garden.charts.b) return cleanChoices(null);
  const t = traits(garden.charts), [m, n = m] = t.markings;
  return cleanChoices({ family: garden.hatched?.family || t.family, age: garden.hatched?.stage === 'budling' ? 'budling' : 'hatchling', coatA: t.coat.a.element, coatB: t.coat.b.element,
    markA: m.kind, markB: n.kind, earA: t.venus[0].shape, earB: t.venus[1].shape, tail: t.tail.kind, spot: t.spot.place });
}
export function shuffleLooks(c, rnd = Math.random) {
  const out = { ...c };
  for (const k of LOOKS) { const o = CHOICES[k][1]; out[k] = o[Math.floor(rnd() * o.length)][0]; }
  return settle(out).choices;
}

// ---------- two charts that give the chosen looks ----------
function random(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// what the charts must do, in the order it matters: the animal and coat before anything else
const RULES = [['family', 40], ['coatA', 20], ['coatB', 20], ['markA', 12], ['markB', 12], ['earA', 12], ['earB', 12], ['tail', 5], ['spot', 3], ['habit', 3]];
export function looksOf(charts) {
  const t = traits(charts), [m, n = m] = t.markings;
  return { family: t.family, coatA: t.coat.a.element, coatB: t.coat.b.element, markA: m.kind, markB: n.kind, earA: t.venus[0].shape, earB: t.venus[1].shape, tail: t.tail.kind, spot: t.spot.place };
}
export function chartsFor(choices, seed = 11, limit = 4000) {
  const c = settle(choices).choices, rnd = random(seed), points = [...PLANETS, 'asc', 'mc'], movable = points.filter(p => p !== 'moon' && p !== 'venus');
  const own = { a: c.coatA, b: c.coatB }, both = ELEMENT_OF_FAMILY[c.family];
  const fixed = { a: { moon: ELEMENT_OF_MARK[c.markA], venus: ELEMENT_OF_SHAPE[c.earA] }, b: { moon: ELEMENT_OF_MARK[c.markB], venus: ELEMENT_OF_SHAPE[c.earB] } };
  // somewhere in one of an element's three signs, clear of the sign's edges
  const within = el => Math.round(((ELEMENTS.indexOf(el) + 4 * Math.floor(rnd() * 3)) * 30 + 0.3 + rnd() * 29.2) * 100) / 100;
  const copy = ch => ({ a: { ...ch.a, lon: { ...ch.a.lon } }, b: { ...ch.b, lon: { ...ch.b.lon } } }), some = l => l[Math.floor(rnd() * l.length)];
  // first the elements, which make the animal and the two colors: how far each chosen one is from leading
  const short = (e, el) => Math.max(0, Math.max(...ELEMENTS.filter(k => k !== el).map(k => e[k])) - e[el] + 0.05);
  const gap = ch => { const ea = elements(ch.a), eb = elements(ch.b); return short(ea, own.a) + short(eb, own.b) + short(Object.fromEntries(ELEMENTS.map(k => [k, ea[k] + eb[k]])), both); };
  const start = () => {
    let ch, g = Infinity;
    for (let tries = 0; tries < 12 && g > 0; tries++) {
      const one = who => ({ version: CHART_VERSION, offset: 0, timeKnown: true, retro: {}, uncertain: {}, lon: Object.fromEntries(points.map(p => [p, within(fixed[who][p] || (rnd() < 0.5 ? own[who] : both))])) });
      let now = { a: one('a'), b: one('b') }, h = gap(now);
      for (let i = 0; i < 150 && h > 0; i++) {
        const next = copy(now);
        for (let k = rnd() < 0.5 ? 1 : 2; k > 0; k--) { const who = some(['a', 'b']); next[who].lon[some(movable)] = within(some([own[who], both, some(ELEMENTS)])); }
        const g2 = gap(next); if (g2 <= h) { now = next; h = g2; }
      }
      if (h < g) { ch = now; g = h; }
    }
    return ch;
  };
  // then the rest, by moving points only within their own element, so the animal and colors stay put
  const missing = ch => { const got = looksOf(ch); const misses = RULES.filter(([k]) => (k === 'habit' ? c.habit && !quirksOf(ch).some(q => q.kind === c.habit) : got[k] !== c[k]));
    if ((typeof HOST === 'undefined' || HOST === 'web') && c.rug) {
      const line = mercury(ch);
      const want = ['interrupt','sleep'].includes(c.rug) ? 'ordinary' : c.rug;
      if ((line ? line.cheat ? 'cheat' : 'ordinary' : 'quiet') !== want) misses.push(['rug', 38]);
    }
    return misses;
  };
  const cost = l => l.reduce((n, [, w]) => n + w, 0);
  let best = null, bestCost = Infinity, ch = null, h = Infinity;
  for (let i = 0, stuck = 0; i < limit && bestCost > 0; i++) {
    let next;
    if (!ch || stuck++ > 350) { next = start(); stuck = 0; h = Infinity; }
    else {
      next = copy(ch);
      // a short tail needs both Mars clear of everything: every contact is a multiple of 30 degrees, so gather
      // the other points near the same degree of their signs and stand Mars half a sign away
      if (c.tail === 'short' && rnd() < 0.3) for (const w of ['a', 'b']) for (const p of points) next[w].lon[p] = signOf(next[w].lon[p]) * 30 + (p === 'mars' ? 25 + rnd() * 3 : 7 + rnd() * 9);
      for (let k = rnd() < 0.5 ? 1 : 3; k > 0; k--) { const w = some(['a', 'b']), p = some(points); next[w].lon[p] = within(elementOf(signOf(next[w].lon[p]))); }
    }
    const n = cost(missing(next));
    if (n <= h) { if (n < h) stuck = 0; ch = next; h = n; }
    if (n < bestCost) { best = next; bestCost = n; }
  }
  return { charts: best, missed: missing(best).map(([k]) => k) };
}

// ---------- the pretend garden ----------
// a date in the chosen season (2026) whose Moon is nearest the chosen one, early in the evening
const MONTH = { spring: 3, summer: 6, autumn: 9, winter: 0, festival: 11 }, AGE = { crescent: 4, half: 7.4, full: 14.77, none: 0 }, LUNATION = 29.530588853;
export function dateFor(choices) {
  const c = cleanChoices(choices), days = Array.from({ length: 30 }, (_, i) => new Date(2026, MONTH[c.season], i + 1, 18));
  const off = d => { const x = Math.abs(moonAge(d) - AGE[c.moon]); return Math.min(x, LUNATION - x); };
  // the Moon counts as full within hours of it, so that evening's clock is set to the moment
  const day = days.reduce((a, b) => (off(b) < off(a) ? b : a));
  const hours = Array.from({ length: 24 }, (_, h) => new Date(2026, MONTH[c.season], day.getDate(), h));
  return c.moon === 'full' ? hours.reduce((a, b) => (off(b) < off(a) ? b : a)) : day;
}
// Shortcuts to the garden's own controls. Winter needs a fresh landscape.
export const ANGLER_TIMES = [['afternoon','Afternoon'], ['dusk','Dusk'], ['night','Dark'], ['morning','Morning'], ['winter','Winter dusk (restart)']];
export const anglerTime = light => ({ angler:'', clock:'hold', light: light === 'winter' ? 'dusk' : light,
  ...(light === 'winter' ? { season:'winter', place:'dock', evening:'first' } : {}) });
export const HOUR = { noon: 12, afternoon: 17.2, sunset: 18, dusk: 18.8, night: 20.6, morning: 17.2 };
const PLACE = { name: 'Pretend town', region: '', country: '', countryCode: '', lat: 40, lon: 0, tz: 'UTC' };
export function tryoutGarden(choices, settings = null) {
  const c = cleanChoices(choices), when = dateFor(c), ago = n => new Date(when.getTime() - n * 864e5).toISOString();
  const { charts, missed } = chartsFor(c), g = newGarden(when.getTime());
  for (const w of ['a', 'b']) charts[w].utc = '2000-01-01T12:00:00.000Z';
  g.createdAt = ago(20); g.pretend = true;
  g.birth = { a: { name: 'Rowan', date: '2000-01-01', time: '12:00', place: PLACE }, b: { name: 'Wren', date: '2000-01-01', time: '12:00', place: PLACE }, enteredAt: ago(20), sample: true };
  g.charts = { ...charts, choice: 0 };
  if (settings) g.settings = { ...g.settings, ...settings };
  if (c.introductions === 'known') g.angler.named = g.birdsong.named = g.birdsong.buttonNamed = true;
  g.settings.festiveDecor = c.season === 'festival';
  g.birdsong.strands = Number(c.strands);
  if (typeof HOST === 'undefined' || HOST === 'web') {
    const { skin, hair, haircolour, outfit, brow, freckles, beautyMark } = c, look = { skin, hair, haircolour, outfit, brow, freckles, beautyMark, name: 'Rowan' };
    if (c.dressing && c.dressing !== 'older') g.dressing = readDressing({ status: 'draft', look, ...(c.dressing === 'half' ? { tab: 'hair', page: 1 } : { tab: 'you', page: 0 }) });
  }
  if (c.age === 'egg') return { garden: g, missed };
  const kin = inherit(charts), quirks = quirksOf(charts);
  if (c.habit) quirks.sort((x, y) => (y.kind === c.habit) - (x.kind === c.habit));   // the chosen one shows first
  const H = g.hatched = { at: ago(19), name: kin.name, family: kin.family, element: kin.element, elements: kin.elements, colours: kin.colours, shownAs: kin.family, felt: true,
    profile: { ...profileOf(traits(charts)), family: kin.family }, quirks };
  if (c.evening !== 'first' || c.age === 'waking' || c.age === 'sleepy') {
    g.visits = c.evening === 'snag' ? 5 : 4;   // the evening that opens is the next one: even brings the snag, odd the pause
    g.lastVisitAt = ago(1);
    g.hatchling.returnCursor = Math.max(0, HATCHLING.returns.findIndex(r => r.id === c.arrive));
    g.angler.met = true; g.birdsong.met = true; g.gardener.met = true; g.gardener.named = true; g.juniper.met = true; g.juniper.named = true;
  }
  // one that has grown, or is about to, has found every habit; a chosen habit is left for a budling to show again
  const grown = ['sleepy', 'waking', 'budling'].includes(c.age), found = c.age === 'budling' && c.habit ? quirks.slice(1) : grown || c.pages === 'all' ? quirks : c.pages === 'some' ? quirks.slice(-1) : [];
  for (const [i, q] of found.entries()) g.bond.pages[q.kind] = { foundAt: ago(10 - i), visit: 2 + i, together: 600 * (i + 1) };
  if (c.age === 'sleepy') H.growth = { sleepy: ago(1) };
  if (c.age === 'waking') H.growth = { sleepy: ago(1), tucked: ago(0.5) };
  if (c.age === 'budling') { H.stage = 'budling'; H.marks = { hatchling: H.at, budling: ago(3) }; H.growth = { sleepy: ago(4), tucked: ago(3.5), grew: ago(3), woke: ago(3) }; }
  return { garden: g, missed };
}

export const GARDEN_GAMES = typeof HOST === 'undefined' || HOST === 'web' ?
  { hide:'Hide and seek', step:'Tall step', stone:'Pebble', copy:'Copycat', pond:'Somebody in the pond' } : {};
