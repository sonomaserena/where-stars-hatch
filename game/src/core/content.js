// What the residents say, what the journal holds and what the hatchling writes.
// The Angler's lines are canon from the Resident Character Bible, Volume I (D-002);
// the journal and diary lines are new and follow the Bible's voice rules.

export const ANGLER = {
  name: 'The Angler',
  // first ordinary welcome, then the familiar one on later visits (Volume I, B)
  welcomeFirst: 'Come round this side. You’ll get the sun on your knees.',
  welcomeFamiliar: 'There you are. This end’s dry.',
  // ordinary lines, taken in turn and never the same one twice running (Volume I, B and D)
  ordinary: [
    { text: 'Fine buttons. I’ve caught every one.', aside: 'They work the line free of a cardigan button.' },
    { text: 'Went round the long way this morning. Nice to see the back of the hill for a change.' },
    { text: 'Could’ve been a fish. I only saw the ring it left.' },
    { text: 'The last bit goes better if I’ve got my hands full.', aside: 'They lift the reed tip and watch the float settle.' },
    { text: 'I like when you stop here.' },
  ],
  // at dusk, when the frog is on the pink lily (design 3, "The first evening at the dock")
  frog: 'Hear that? Little fellow under the dock. He always starts before I’ve packed up.',
  frogAgain: 'He’s on his lily again. Keeps better time than I do.',
  lookAction: 'Look by the lily pad',
  // the frog has gone in before the player looked (Volume I, H: the empty-pad fallback)
  emptyPad: 'Gone under. He’ll be back up by the time I’ve rebaited.',
  makeRoom: 'The Angler shifts along the bench, making room.',
  ambient: ['Other sleeve now.', 'The float bobs, and settles.', 'Their free hand keeps time against a knee.'],
  voice: 'low',
  // later evenings: a snag first, then a receptive pause (Volume I, B, D and H)
  snag: {
    seen: 'The Angler is working the line free of a cardigan button.',
    line: 'Oh, come on. I had that sleeve free a minute ago.',
    freed: 'The line comes free. They settle back and watch the cork.',
  },
  knee: 'Their free hand keeps time against a knee.',
  // Conversational Curiosity (Volume I, E): one personal opening per visit, never during a snag,
  // two only when both fit. Dismissing one neither uses it up nor swaps it for another.
  topics: {
    hat: { ask: 'What’s the strangest thing you’ve caught?', answer: 'My hat. Put it straight back on, too. Wet ears all the way home.' },
    sameHat: { ask: 'Is that the same hat?', answer: 'Same hat. Second band.' },
    tune: { ask: 'What were you humming?', answer: 'One of mine. I can do the first bit looking straight at you. For the rest I have to look at my shoes.', after: 'They look down and go back to fishing.' },
    tuneEnd: { ask: 'Can I hear the end?', answer: 'I hoped you’d ask. Keep looking over there a minute.', after: 'Their free hand taps twice, rests, then taps once more. They glance over.' },
  },
  notNow: 'Just sitting',
  // volunteered once, on a later visit after the tune's ending (Volume I, D)
  breathe: 'Took two notes out. I can breathe now.',
};

export const JOURNAL = {
  pondFrog: {
    title: 'Pond frog',
    place: 'The fishing dock, on the pink lily',
    when: 'Dusk and after',
    note: 'A small green frog who keeps to one pink lily by the jetty. He starts singing at dusk, before the Angler has packed up, and goes quiet if you lean too close.',
    angler: 'The Angler knows him by the pad he uses.',
  },
};

export const FROG = {
  first: 'A small frog sits on the pink lily, throat puffing. He holds very still while you look.',
  again: 'The pond frog, on his pink lily. He looks back at you, unbothered.',
  notYet: 'Just the pink lily. Nobody on it yet.',
  croak: 'A small croak from under the dock.',
};

export const HATCHLING = {
  // once, for one that hatched before the charts coloured its felt and marked it (D-025)
  felt: name => `${name}’s felt has taken on a little of each of you tonight. Pet it, then look closer to see where each part came from.`,
  // the first time in an evening it settles in its favourite spot (D-030)
  favourite: (name, spot) => `${name} has settled ${{ step: 'on the cottage step', jetty: 'at the end of the jetty', bench: 'at the dock bench', hilltop: 'at the top of the hill', chair: 'by Mrs. Birdsong’s chair', orchard: 'under the apple trees' }[spot]}. It seems to like it here best of anywhere.`,
  // once, for a garden whose hatchling first showed as the bunny stand-in and now has its own felt (D-024)
  becomes: (name, family) => `${name} looks more like itself tonight: a little felt ${family}, the way your stars said.`,
  // never text for its feelings: these describe what it does, for readers with sound off
  pet: ['It leans into your hand and its ears go soft.', 'It squeezes its eyes shut, pleased.', 'One ear flicks; it nudges your knee.'],
  hopUp: 'Your hatchling hops up into the space beside the Angler.',
  // new: when the hill lamp comes on, it goes a little way along the path and looks back for you
  lead: 'Your hatchling’s ears go up. It hops a little way along the path past the pond, then looks back for you.',
  // what it was doing when you came back (design 8, "What it did while you were gone"), in turn
  returns: [
    { id: 'doorstep', text: 'Your hatchling has fallen asleep on the doormat, waiting for you.', wake: 'It stretches all the way to its toes and comes to find you.' },
    { id: 'bench', text: 'Your hatchling went on ahead. It’s on the Angler’s bench, keeping your spot.' },
    { id: 'reeds', text: 'Your hatchling is down by the reeds, watching the pink lily.' },
  ],
  // short lines in its own voice, one waiting for you on each return (design 8, "What it did while you were gone")
  diary: [
    'Today I sat in the Angler’s spot. It was still warm.',
    'I listened for the frog. I think he was listening for me.',
    'I tried to carry the lantern light home in my paws. It got out on the way.',
    'The pond had the whole sky in it. I only drank a little.',
  ],
};

export const HINTS = {
  start: 'The lantern down by the pond is lit. Walk over the rise to find it.',
  move: 'Drag in the circle to walk. Push further to jog.',
  tap: 'Tap people and things to say hello.',
  sit: 'There’s room on the bench. Sitting lets the evening go by.',
  home: 'When you’re ready, the cottage door takes you in for the night.',
  hill: 'A lamp has come on up the hill, along the path past the pond. Somebody is setting up a telescope.',
  orchard: 'The path home runs through the orchard. Give a tree a shake, or take an apple from the basket.',
};

// the orchard (new, D-023): what a shake brings down in each real season, the stored apples, and the
// hatchling with an apple. Like the hatchling's other lines, these say what it does, not what it feels.
export const ORCHARD_TEXT = {
  shake: {
    spring: ['Blossom comes down all round you. Your hatchling sneezes.', 'A shower of petals. A few stay caught on your hatchling.', 'The whole tree lets go of a little blossom, and keeps the rest.'],
    summer: ['The leaves hush. The little green apples hold on; they aren’t ready yet.', 'A few leaves come down, and nothing else. The apples are still small and hard.'],
    autumn: ['Thump. An apple lets go and rolls.', 'Leaves, then an apple, bouncing off a root.', 'Something drops through the branches and rolls off into the clover.'],
    winter: ['Frost comes down in a glitter. Your hatchling sneezes.', 'The branches are bare. A little frost sifts down and catches the light.', 'A twig shrugs off its frost, then holds still again.'],
  },
  autumnKept: 'Only leaves this time. The tree is keeping the rest.',
  basket: {
    take: ['You take an apple from the basket.', 'You pick out a red one from near the top.'],
    winter: 'You take one of the stored apples from under the little roof.',
  },
  pickUp: 'You pick up the apple.',
  sniff: 'Your hatchling hops over to the apple and sniffs it all over.',
  give: {
    first: 'Your hatchling turns the apple round twice, then takes a very serious bite.',
    again: ['Your hatchling settles down with the apple between its front feet.', 'Your hatchling sniffs the apple, then gets on with it.'],
    done: 'It finishes the apple, core and all, and looks over at the basket.',
  },
};

export const EVENING_END = {
  title: 'Goodnight',
  lines: (s) => [
    s.frogFound ? 'The pond frog is in your field journal.' : 'The frog will be on his lily again at dusk.',
    s.satTogether ? 'You watched the light go from the Angler’s bench.' : 'The Angler’s bench has room, when you want it.',
    s.looked ? 'You looked through Mrs. Birdsong’s telescope.' : s.metBirdsong ? 'Mrs. Birdsong was up on the hill with her telescope.' : null,
    s.apple ? 'Your hatchling had an apple in the orchard.' : null,
    'The Angler will be at the dock tomorrow.',
  ].filter(Boolean),
};

// Mrs. Birdsong on the stargazing hill. Lines are canon from Volume I ("Mrs. Birdsong", sections B–E and
// the household mystery) unless marked new; new lines follow her voice rules. Her ordinary pool keeps
// her rough 70/30 everyday-to-guidance rhythm. The chart question (D-022) is always on offer once there are charts.
export const BIRDSONG = {
  name: 'Mrs. Birdsong',
  voice: 'birdsong',
  // first meeting and later ones (B: affection, unfamiliar visitor / familiar company)
  welcomeFirst: { knit: 'Come where I can see you. There. It’s lovely to have a face above the knitting.', read: 'Oh, I’m glad you came up.' },
  welcomeFamiliar: { knit: 'Oh, I’m glad you came up.', read: 'I’ve been wanting to tell you this bit.', readAside: 'She finds her place.' },
  // at the telescope (B: concentrating), then the look she offers once it's clear (new, guidance)
  scope: 'A moment. It’s just coming clear.',
  scopeSeen: 'Mrs. Birdsong has one eye to the telescope. Her other hand turns a brass knob, a hair at a time.',
  scopeDone: 'She straightens from the eyepiece, pleased with something.',
  invite: 'There. Come and have a look. Mind the brass, it’s cold.',
  inviteAction: 'Have a look',
  notNow: 'Not now',
  lookAction: 'Look through the telescope',
  sitsDown: 'She settles back into her chair and picks up where she left off.',
  // ordinary lines, in turn and never the same one twice running; `with` limits a line to what she's
  // holding. Seven everyday, two guidance (new, true sky tips); the telescope invitation is the third.
  ordinary: [
    { text: 'Would you look at the back of that seam? Quite pleased with it.', with: 'knit' },
    { text: 'This cup cools quicker if I’ve a story to tell. I timed it twice. Both times I forgot to drink it.' },
    { text: 'The first star out is very often a planet. It’s the one that doesn’t twinkle.', guide: true },
    { text: 'I tried knitting a pocket big enough for a book. It pulled my cardigan down on one side. Excellent bookmark, though.' },
    { text: 'My granddaughter’s girlfriend asked for my bad baking recipe. Said it was the only cake that travelled in the post. Sensible girl.' },
    { text: 'I saw the fish come up. What it made of the evening is its own business.' },
    { text: 'For the faint ones, look a little to one side. They come out when you stop staring.', guide: true },
    { text: 'I like this light for mending. I can see which bit of the hole is my fault.', with: 'knit' },
    { text: 'My grandson chose his own name. Took him most of a summer and two library cards. He got it exactly right.' }, // new
    { text: 'I had a theory the left sleeve wears out first, being the one under the book. Switched arms for an afternoon. It was the chair all along. I owe the book an apology. I have very little to say to the chair.' }, // new setup, canon ending
  ],
  // what she's doing when you come near, by what she has in her lap (E: ambient; D: the day goes on)
  ambient: {
    knit: { aside: 'She turns the cuff over.', text: 'Oh, that came out nicely.', after: 'She carries on.' },
    read: { aside: 'She’s reading a mystery aloud to herself, and doing the dog’s part in a growl.' },
    interrupt: { aside: 'Halfway through a sentence her finger goes up to dispute the evidence. Then she backs up a sentence and does both voices again.' },
    letFinish: { aside: 'Her finger goes up mid-sentence, then slowly folds back down. She reads on.' },
  },
  hatchling: { look: 'She tilts her knitting so the little one can see.', done: 'When it loses interest, she quietly turns it back.' },
  // Conversational Curiosity (E): one opening per visit, two only in a quiet tea break, none at the telescope
  topics: {
    cuff: { ask: 'Why turn the cuff inside out?', answer: 'That’s where all the work is. The outside looks very fine for something that contributed so little.' },
    dog: { ask: 'Why are you doing that voice?', answer: 'It’s the dog’s evidence. Perfectly good evidence. You’ll have to excuse the growl.' },
    dogFirst: { ask: 'Who did the voice first?', answer: 'My granddaughter. Had us all growling by supper. Pass the butter sounded quite menacing.' },
    finish: { ask: 'Do you ever let anybody finish a story?', answer: 'My granddaughter got through a whole chapter once. I had a row of buttonholes to count.' },
    mystery: { ask: 'Where is Mr. Birdsong?' },
  },
  // volunteered once on a later visit after the cuff answer, with the cuff in view (E)
  cuffLater: 'Wore it the other way this morning. Thought the stitches deserved an outing.',
  // the household mystery (Volume I, "exact exception"): one line on selection, no immediate repeats
  mystery: [
    'Oh, somewhere about. Would you like the good chair?',
    'I meant to ask him that myself. Then the kettle boiled.',
    'He went to fetch the Moon. I told him we already had one.',
    'Around somewhere, I imagine. He usually is.',
    'Well, his tea’s getting cold.',
    'Did you want him for anything in particular? I’ve got the scissors, if it’s those.',
    'I’d have to get up to tell you, dear. I’ve only just sat down.',
    'He said he’d be a minute. I’ve put the little pot on.',
    'If he took the shortcut, there’s time for another biscuit.',
    'Oh, goodness. Was I meant to keep him for you?',
    'If you happen to see him, tell him I’ve turned his toast over.',
    'I usually leave that to him. He knows where his feet are.',
    'I did ask. I had a knitting needle in my mouth, so goodness knows what he heard.',
    'Couldn’t say, dear. Help yourself to the marmalade.',
    'I expect he’ll remember what he went for before I do.',
  ],
  notNowTopic: 'Just visiting',
  // the stable chart question (Volume I, "Stable chart action"; D-022): one observation from the pair's
  // real synastry, the strongest contacts in turn, and Show me opens the wheel at it. She notices; the
  // players decide what it means. Never destiny, never a verdict on the two of them. "Those two make a
  // corner. Shall we look?" is canon and only ever said of a real square. The rest are new.
  chart: {
    ask: 'What did you notice about our charts?',
    show: 'Show me',
    // {A} {pa} {B} {pb}: the two people and their placements; {orb}: how close, in words
    lines: {
      conjunction: ['{A}’s {pa} and {B}’s {pb} sit nearly on top of each other, {orb}. Two lights that close always make me look twice.',
        '{A}’s {pa} is right up beside {B}’s {pb}, {orb}. Like two buttons sewn on the same card.'],
      opposition: ['{A}’s {pa} sits straight across the sky from {B}’s {pb}, {orb}. I like to look from both ends of the telescope stand before I settle on anything.',
        '{A}’s {pa} and {B}’s {pb} are on opposite sides of the wheel, {orb}. Like two chairs either side of a fire.'],
      square: ['Those two make a corner. {A}’s {pa} and {B}’s {pb}, {orb}. Shall we look?',
        '{A}’s {pa} and {B}’s {pb} make a corner, {orb}. My knitting turns one just like it at every heel. Shall we look?'],
      trine: ['{A}’s {pa} and {B}’s {pb} are a third of the way round from each other, {orb}. Some evenings the telescope settles with hardly any fuss.',
        '{A}’s {pa} and {B}’s {pb} make a trine, {orb}. Even spacing, like stitches that come out right without counting.'],
      sextile: ['{A}’s {pa} and {B}’s {pb} are a sixth of the way round, {orb}. A small gap in the clouds is worth a second look.',
        '{A}’s {pa} and {B}’s {pb} make a sextile, {orb}. Not much of a gap. Room enough for a look, though.'],
    },
    exact: 'almost exactly',
    within: n => 'about ' + ['', 'a degree', 'two degrees', 'three degrees', 'four degrees', 'five degrees', 'six degrees', 'seven degrees', 'eight degrees'][n] + ' apart from exact',
    unsure: '{X}’s Moon moves with the time of birth, so hold that one loosely.',
    yours: 'What it means is yours to decide. I only notice things.',
    none: 'I’ve looked, and I can’t find a line between your two charts I’d stand behind. The chart’s still yours to read.',
  },
};

// what the telescope shows (new). Real sky only: tonight's Moon when it is up in the evening, otherwise
// a target that really is well placed on evenings in that month (northern hemisphere for now).
export const EYEPIECE = {
  moonWaxing: 'See the edge where the light stops? It’s sunrise there. The mountains throw long shadows along it.',
  moonFull: 'Full, or near enough. It looks flattest like this. Nothing up there has a shadow to speak of.',
  moonWaning: 'Just up. The shadow edge is sunset there now, the other side of full.',
  pleiades: { title: 'The Seven Sisters', line: 'The Seven Sisters. Most people count six. I’ve had nine on a good night, and I don’t believe a word of it.' },
  mizar: { title: 'Mizar and Alcor', line: 'The bend in the Plough’s handle. Two stars, if you look properly. Three, through this.' },
  albireo: { title: 'Albireo', line: 'One gold, one blue. They’ve been keeping each other company longer than anybody’s been looking.' },
  noMoon: 'No Moon tonight. ',
};
