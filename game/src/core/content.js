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
  // never text for its feelings: these describe what it does, for readers with sound off
  pet: ['It leans into your hand and its ears go soft.', 'It squeezes its eyes shut, pleased.', 'One ear flicks; it nudges your knee.'],
  hopUp: 'Your hatchling hops up into the space beside the Angler.',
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
};

export const EVENING_END = {
  title: 'Goodnight',
  lines: (s) => [
    s.frogFound ? 'The pond frog is in your field journal.' : 'The frog will be on his lily again at dusk.',
    s.satTogether ? 'You watched the light go from the Angler’s bench.' : 'The Angler’s bench has room, when you want it.',
    'The Angler will be at the dock tomorrow.',
  ],
};
