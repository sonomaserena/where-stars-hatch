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
  // never text for its feelings: these describe what it does, for readers with sound off
  pet: ['It leans into your hand and its ears go soft.', 'It squeezes its eyes shut, pleased.', 'One ear flicks; it nudges your knee.'],
  hopUp: 'Your hatchling hops up into the space beside the Angler.',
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
};

export const EVENING_END = {
  title: 'Goodnight',
  lines: (s) => [
    s.frogFound ? 'The pond frog is in your field journal.' : 'The frog will be on his lily again at dusk.',
    s.satTogether ? 'You watched the light go from the Angler’s bench.' : 'The Angler’s bench has room, when you want it.',
    'The Angler will be at the dock tomorrow.',
  ],
};
