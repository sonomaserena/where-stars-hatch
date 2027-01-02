// What the residents say, what the journal holds and what the hatchling writes.
// The Angler's lines are canon from the Resident Character Bible, Volume I (D-002);
// the journal and diary lines are new and follow the Bible's voice rules.

// the speech card's own few words (D-089). `more` only shows when large text leaves no room for every question at once
export const TALKING = { next: 'Go on', done: 'Back to the garden', more: 'Ask something else', closer: 'Look closer' };

export const ANGLER = {
  name: 'The Angler',
  // first ordinary welcome, then the familiar one on later visits (Volume I, B)
  welcomeFirst: 'Come round this side. You’ll get the sun on your knees.',
  welcomeFamiliar: 'There you are. This end’s dry.',
  // new: the first evening they see it after it has grown (design 5, "Budling")
  budling: { text: 'Look who’s grown. You’ll be wanting more of the bench.', aside: 'The Angler looks your budling up and down, then shifts along without being asked.' },
  // ordinary lines, taken in turn and never the same one twice running (Volume I, B and D)
  ordinary: [
    { text: 'Fine buttons. I’ve caught every one.', aside: 'They work the line free of a cardigan button.' },
    { text: 'Went round the long way this morning. Nice to see the back of the hill for a change.' },
    { text: 'Could’ve been a fish. I only saw the ring it left.' },
    { text: 'The last bit goes better if I’ve got my hands full.', aside: 'They lift the reed tip and watch the float settle.' },
    { text: 'I like when you stop here.' },
  ],
  // at dusk, when the frog is on the pink lily (design 3, "The first evening at the dock")
  frog: 'Hear that? Little fellow under the dock. It always starts before I’ve packed up.',
  frogAgain: 'It’s on its lily again. Keeps better time than I do.',
  lookAction: 'Look by the lily pad',
  // the frog has gone in before the player looked (Volume I, H: the empty-pad fallback)
  emptyPad: 'Gone under. It’ll be back up by the time I’ve rebaited.',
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
    tune: { ask: 'What were you humming?', answer: 'One of mine. I can do the first bit looking straight at you. For the rest I have to look at my shoes.', after: 'They look down and go back to fishing.', beats: ['', '', 'away'] },
    // 'away': they look off while they say that sentence
    tuneEnd: { ask: 'Can I hear the end?', answer: 'I hoped you’d ask. Keep looking over there a minute.', beats: ['', 'away'], after: 'Their free hand taps twice, rests, then taps once more. They glance over.' },
  },
  notNow: 'Just sitting',
  // the Look Closer page. The lines in quotation marks are canon (Volume I, "Look Closer, sample portrait copy"); the rest is
  // new, from the approved sheet and portrait. `hat` and `tune` wait until you've been told those stories
  notes: {
    sub: 'A regular at the dock',
    place: '“Fishing dock. Follow the lantern and you’ll see my hat.”',
    look: 'A straw hat with a teal band, and brown curls all round the edge of it. The cardigan has good wooden buttons. The line has found every one.',
    likes: 'The dry end of the bench. Company, best of all when everybody has something to do with their hands.',
    hat: '“Caught this hat once. Still fits.”',
    tune: '“That little bit I hum is mine.”',
    now: { Sit: 'Resting on the bench.', Fish: 'Watching the float.', Lift: 'Lifting the tip of the rod, just to see.', MakeRoom: 'Shifting along to make room.', Button: '“Working a loop out of my sleeve. You can see how well it’s going.”' },
    winter: typeof HOST === 'undefined' || HOST === 'web' ? {
      look: 'A knitted hat with flaps over the ears and a bobble on top, and brown curls coming out from under it. The mittens match the scarf. The straw hat has the winter off.',
      lap: 'Sorting out a length of line, a bit at a time.',
    } : null,
  },
  // volunteered once, on a later visit after the tune's ending (Volume I, D)
  breathe: 'Took two notes out. I can breathe now.',
};

// Their words are canon where Volume II, 1 gives them, less anything about flowers: nobody's garden has any until planting is made (build plan 6.4)
export const GARDENER = {
  name: 'The Gardener',
  looksUp: 'The Gardener looks up from the soil.',
  looksRound: 'The Gardener looks round.',
  busy: 'The Gardener has both hands full just now.',
  welcomeFirst: { text: 'Hello. I’ve been enjoying this light.', face: 'gWelcome' },
  welcomeFamiliar: { text: 'I’m always pleased to see you here.', face: 'gWelcome' },
  // when: low, sat or up, for a line that only makes sense on their knees, on the wall or on their feet
  ordinary: [
    { text: 'One moment. I’m trying to decide something tremendously unimportant.', face: 'gDoubt', when: 'up' },
    { text: 'Nearly finished here.', face: 'gPleased', when: 'low' },
    { text: 'I’ve done quite enough bending for one day.', face: 'gPleased', when: 'sat' },
    { text: 'These are my good trousers. They were my gardening trousers until I became particularly fond of them.', face: 'gCome' },
    { text: 'I nearly bought a yellow coat once. I went home to think about it and bought a yellow cushion instead. It was a very disappointing compromise.', face: 'gDoubt' },
    { text: 'I look forward to this particular colour every year.', face: 'gColour', season: 'autumn' },
    { text: 'Everything stands out beautifully today.', face: 'gColour', season: 'winter' },
    { text: 'Someone once told me to put something interesting in the corner of a room. I put a chair there. Then I had to find something interesting to do in it.', face: 'gRather' },
    { text: 'I’ve always wanted a coat with an enormous collar.', face: 'gShy' },
  ],
  // one question an evening, in this order. after: the one they have to have told you on an earlier evening
  order: ['more', 'shoes', 'again'],
  topics: {
    more: { ask: 'Do you like gardening more than anything else?', answer: 'Oh, I wouldn’t say that. I have an enormous appreciation for a beautifully cut coat. And a really good lunch.', face: 'gDelight' },
    shoes: { ask: 'Do you like bright colours?', answer: 'Very much. I had a pair of extraordinarily bright shoes once. I could see them from the other end of the room. Lovely things.', face: 'gShy', after: 'more' },
    again: { ask: 'Why didn’t you wear the shoes again?', answer: 'I thought they might be a little much. Then I spent a great deal of time wishing I’d worn them.', face: 'gFlustered', after: 'shoes' },
  },
  notNow: 'Just saying hello',
  notes: {
    sub: 'Looks after the Moon Garden',
    place: '“The Moon Garden. I like seeing what comes up together.”',
    look: 'An indigo head wrap with cream moons on it, knotted on top, and silver in the curls underneath. The sleeves are pushed up to the elbows.',
    likes: 'Unexpected colours. Coats, collars and shoes, the less sensible the better.',
    shoes: '“I once had the most extraordinary pair of shoes.”',
    again: '“I think I’d wear them again.”',
    now: { Dig: 'Turning the soil over with a trowel.', Kneel: 'Kneeling on the stones, patting the soil flat.', Water: 'Watering the bed, a little at a time.', Tray: 'Seeing to the seed tray.', Rest: 'Sitting on the wall for a minute.', Walk: 'Walking round to see it from the other side.', Consider: 'Trying to decide something tremendously unimportant.', other: 'Having another look at the garden.' },
  },
};

// Juniper's words are canon (Volume II, 4). They and Clover are the two who may use exclamation marks.
// when: 'basket' while they're counting, 'wet' in the rain. thought: they've lost the beginning of an idea, which you can ask about another evening
export const JUNIPER = {
  name: 'Juniper',
  arrives: 'Juniper waves with their whole arm.',
  busy: 'Juniper is after a runaway apple.',
  welcomeFirst: { text: 'Hello! Lovely to see you.', face: 'jHello' },
  welcomeFamiliar: { text: 'Oh, hello! I’ve thought of something rather good. Hang on. What was I saying?', face: 'jWhere', thought: true },
  welcomeAgain: { text: 'I’m glad you came this way.', face: 'jHello' },
  ordinary: [
    { text: 'Twenty-three. Twenty-four. Please don’t say anything for a moment.', face: 'jTwentyFour', when: 'basket' },
    { text: 'Oh! I left something outside.', face: 'jWhere', when: 'wet' },
    { text: 'There they are! I’ve been looking forward to those blossoms.', face: 'jDelight', season: 'spring' },
    { text: 'They’re coming along beautifully. I’ve been keeping an eye on them.', face: 'jDelight', season: 'summer' },
    { text: 'Oh, this is my favourite bit. Everything smells wonderful.', face: 'jDelight', season: 'autumn' },
    { text: 'There’s still plenty to enjoy out here. It’s rather lovely when it’s quiet.', face: 'jListening', season: 'winter' },
    { text: 'You’ll find apples here. Have a look at the trees or the basket.', face: 'jHello' },
    { text: 'I’ve counted them three times. We’ve had three very good harvests.', face: 'jSmall' },
    { text: 'I’ve made a little list. There was something I particularly wanted to put on it.', face: 'jUnsure' },
    { text: 'I’ve been looking at those branches again. I think I’ve found my favourite tree.', face: 'jRemembered', after: 'idea' },
    { text: 'I thought of a wonderful way to carry everything at once. I’ve also discovered why people make two trips.', face: 'jSmall' },
    { text: 'I’ve got two explanations. One of them’s quite good.', face: 'jButton' },
    { text: 'I remembered where I put it yesterday. Unfortunately, I’d already moved it.', face: 'jUnsure' },
    { text: 'I’ve forgotten what I was doing. It’ll be something obvious.', face: 'jWhere' },
    { text: 'Shall we sit for a bit? My feet have had a very busy morning.', face: 'jSmall' },
  ],
  // one question an evening, in this order. needs: something you have to have heard or seen on an earlier evening, or this one
  order: ['idea', 'pencil', 'fun', 'planted', 'tree'],
  topics: {
    idea: { ask: 'What were you going to tell me?', answer: 'You remembered! I was thinking about the orchard in winter. Everybody notices it when the apples are out. I quite like being able to see the shape of the branches. You can see a lot more of them then.', face: 'jRemembered', needs: 'thought' },
    pencil: { ask: 'What happened to your pencil?', answer: 'I’ve got it. Which is good news, because I’ve been looking for it.', face: 'jPencil', needs: 'pencil' },
    fun: { ask: 'What do you do for fun?', answer: 'I like making up games. I used to invent them all the time when I was little. I remember one that became much better after everybody stopped listening to the rules.', face: 'jHello' },
    planted: { ask: 'Who planted the orchard?', answer: 'It was here before I started looking after it. I’ve always rather liked that. There’s something lovely about getting to look after something somebody planted years ago.', face: 'jListening' },
    tree: { ask: 'Which tree is your favourite?', answer: 'Oh, that depends. There’s one I particularly like in spring. Another one has a lovely shape when the leaves come off. I’m very fond of all of them, actually.', face: 'jSmall' },
  },
  notNow: 'Just saying hello',
  notes: {
    sub: 'Keeps the orchard',
    place: '“The orchard! There’s always something interesting going on.”',
    look: 'Copper curls, with a pencil in them and a leaf that nobody has mentioned. Apples in the pockets, two patches, and boots that never matched.',
    likes: 'Eating outdoors. Windy afternoons with nothing important to carry.',
    fun: '“I like making up games.”',
    now: { Basket: '“Counting apples. Again.”', Pockets: 'Looking for the pencil.', Pencil: 'Finding the pencil.', Branches: 'Seeing how the branches are getting on.', Apple: 'Going after an apple.', Walk: 'On the way back for something.', other: 'Out among the trees.' },
    gone: 'Gone home for the evening.',
  },
};

export const JOURNAL = {
  pondFrog: {
    title: 'Pond frog',
    place: 'The fishing dock, on the pink lily',
    when: 'Dusk and after',
    note: 'A small green frog that keeps to one pink lily by the jetty. It starts singing at dusk, before the Angler has packed up, and goes quiet if you lean too close.',
    angler: 'The Angler knows it by the pad it uses.',
  },
};

// The Herbal (D-068, design/living-rhythm.md 6B): the Field Journal's plant pages. Copy only, ahead of the
// feature. Each page is the Fireside Voice in a naturalist's manner (what, where, when, one detail). A plant
// with a planet carries one margin line: "In the old herbals" only for attributions checked in Culpeper's
// Complete Herbal (kind 'herbal'), the lantern willow borrowing the willow's ('borrowed'), chamomile told as
// the report it is ('reported'), and the garden's own lore for plants no herbal ever met ('house'). Planets only: never a remedy, a use or anything to eat.
// Fungi are sketched, not picked. Resident margin lines appear only once that resident has been met.
const RING_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const HERBAL = {
  title: 'The Herbal',
  intro: 'Pressed plants from round the planet, one page each. Some of them belong to a planet, the way the old herbals told it.',
  // said once, on the first page that has a planet
  older: 'The old herbals were written before anyone had found Uranus, Neptune or Pluto, so no plant here belongs to them.',
  press: piece => `Press ${piece}`,
  sketch: 'Sketch it',
  pressed: 'You lay it between the pages and close the book on it.',
  sketched: 'You draw it where it stands, cap and stem and the ground round it.',
  added: name => `Added to your Field Journal: ${name}.`,
  pair: other => `${other} pressed one here too. Now there are two on the page, one from each of you.`,
  pairSketch: other => `${other} drew one here too. Now there are two drawings on the page, one from each of you.`,
  season: (name, season) => `Another ${name}, pressed in ${season}. It goes on the page beside the first.`,
  seasonSketch: (name, season) => `Another ${name}, drawn in ${season}. It goes on the page beside the first.`,
  // a tree keeps one ring for each full year since the hatching, and a pale one for the year it's in
  rings: years => years < 1 ? 'One pale ring, still filling in.'
    : `${RING_WORDS[years] ?? years} ${years === 1 ? 'ring' : 'rings'}, and a pale one still filling in.`,
  // the margin line's second sentence, only for a real contact between the two charts that involves the
  // plant's planet: whose planet first, the distance from 4A.11, the real term last, then See the connection
  distance: {
    conjunction: 'side by side, on the same cushion', sextile: 'a sixth of the way round, near enough to pass the salt',
    square: 'a quarter-turn apart', trine: 'a third of the way round, an easy distance for getting along',
    opposition: 'across the table from each other',
  },
  contact: (a, b, aspect) => `${a} and ${b} sit ${HERBAL.distance[aspect]}. Astrologers call this ${aspect === 'opposition' ? 'an' : 'a'} ${aspect}.`,
  plants: {
    dandelion: { title: 'Dandelion', id: 'BOT-009', planet: 'jupiter', kind: 'herbal', piece: 'a dandelion',
      place: 'Meadows and clearings', when: 'Spring to autumn',
      note: 'Yellow by day and shut by evening. One morning it’s a round head of seeds instead, and the wind takes them a few at a time.',
      herbal: 'In the old herbals, the dandelion belonged to Jupiter.',
      margin: { who: 'Clover', line: 'It blew away halfway through. Now it’s mostly stalk.' } },
    daisy: { title: 'Daisy', id: 'BOT-010', planet: 'venus', kind: 'herbal', piece: 'a daisy',
      place: 'The cottage paths and the grass beside them', when: 'Most of the year',
      note: 'It shuts its petals at dusk and opens them again in the morning, usually before anyone else is up.',
      herbal: 'In the old herbals, the daisy belonged to Venus.' },
    buttercup: { title: 'Buttercup', id: 'BOT-011', planet: 'mars', kind: 'herbal', piece: 'a buttercup',
      place: 'The sunny meadow', when: 'Late spring and summer',
      note: 'The petals shine as if they were wet. Hold one close and it throws a spot of yellow onto your hand.',
      herbal: 'In the old herbals, the buttercup was called crowfoot, or gold cups, and it belonged to Mars.' },
    forgetMeNot: { title: 'Forget-me-not', id: 'BOT-012', planet: null, piece: 'a sprig of forget-me-not',
      place: 'The pond’s edge and damp places in the woods', when: 'Spring',
      note: 'Very small and very blue, with a yellow eye in the middle. It grows thickest where the ground stays wet.' },
    violet: { title: 'Violet', id: 'BOT-013', planet: 'venus', kind: 'herbal', piece: 'a violet',
      place: 'Whispering Grove, in the shade', when: 'Early spring',
      note: 'It keeps its face turned down, as if it were listening.',
      herbal: 'In the old herbals, the violet belonged to Venus.' },
    bluebell: { title: 'Bluebell', id: 'BOT-014', planet: null, piece: 'a bluebell',
      place: 'Whispering Grove', when: 'Spring',
      note: 'All the bells hang from one side of the stem, so the whole stalk bends over with the weight of them.' },
    foxglove: { title: 'Foxglove', id: 'BOT-015', planet: 'venus', kind: 'herbal', piece: 'a foxglove bell',
      place: 'The edge of the woods', when: 'Early summer',
      note: 'Tall, with speckled bells up one side. The bees go all the way in and come out backwards.',
      herbal: 'In the old herbals, the foxglove belonged to Venus.' },
    lavender: { title: 'Lavender', id: 'BOT-016', planet: 'mercury', kind: 'herbal', piece: 'a sprig of lavender',
      place: 'The cottage garden', when: 'Summer',
      note: 'Brush past it and your sleeve smells of it for the rest of the walk.',
      herbal: 'In the old herbals, lavender belonged to Mercury.' },
    chamomile: { title: 'Chamomile', id: 'BOT-017', planet: 'sun', kind: 'reported', piece: 'a chamomile flower',
      place: 'The cottage garden and the meadow’s edge', when: 'Summer',
      note: 'It looks like a small daisy and smells of apples when you step on it.',
      herbal: 'The old herbals give chamomile no planet. One herbalist wrote that the Egyptians gave it to the Sun, and then disagreed with them.' },
    cosmos: { title: 'Cosmos', id: 'BOT-018', planet: null, piece: 'a cosmos flower',
      place: 'The open field', when: 'Late summer and autumn',
      note: 'Long thin stems that sway with every breeze, and flowers that keep their faces up through all of it.',
      margin: { who: 'The Gardener', line: 'I’ve rearranged these three times in my head. They were quite comfortable where they began.' } },
    snowdrop: { title: 'Snowdrop', id: 'BOT-019', planet: null, piece: 'a snowdrop',
      place: 'Under the bare trees', when: 'Late winter',
      note: 'The first flower of the year, out before the snow has finished. It hangs its head, so you have to crouch to see the green inside.',
      margin: { who: 'Clover', line: 'I drew it upside down.' } },
    moonbell: { title: 'Moonbell', id: 'BOT-020', planet: 'moon', kind: 'house', piece: 'a moonbell',
      place: 'Lanternwood', when: 'After dark',
      note: 'A pointed bud all day. After dark it opens into a crescent bowl with a pale pearl in it. The second flower on the stem always opens just after the first.',
      herbal: 'The old herbals never met the moonbell. In this garden it belongs to the Moon, and keeps the Moon’s hours.',
      margin: { who: 'The Mothkeeper', line: 'It opens just as I’m having breakfast. Very considerate.' } },
    toadstool: { title: 'Red-capped toadstool', id: 'BOT-021', planet: null, sketch: true,
      place: 'Mushroom Hollow', when: 'Autumn',
      note: 'Red, with white spots that wash off if it rains hard enough.' },
    funnel: { title: 'Yellow funnel mushroom', id: 'BOT-022', planet: null, sketch: true,
      place: 'Mushroom Hollow', when: 'Summer and autumn',
      note: 'Yellow as an egg yolk and shaped like a small trumpet, with ridges running down underneath instead of gills.' },
    button: { title: 'Cream button mushroom', id: 'BOT-023', planet: null, sketch: true,
      place: 'Mushroom Hollow', when: 'Autumn',
      note: 'Round and pale, in twos and threes, as if they came up to see what was going on.',
      margin: { who: 'Fern', line: 'An interesting little individual. Somewhat irregular around the edges.' } },
    shelf: { title: 'Shelf fungus', id: 'BOT-024', planet: null, sketch: true,
      place: 'Old stumps in the woods', when: 'All year',
      note: 'It grows straight out of a stump in steps, like shelves nobody has put anything on yet.' },
    clustered: { title: 'Clustered mushrooms', id: 'BOT-025', planet: null, sketch: true,
      place: 'Fallen logs', when: 'Autumn',
      note: 'Dozens on one log, each no bigger than a fingernail, all leaning the same way.' },
    mooncap: { title: 'Mooncap', id: 'BOT-026', planet: 'moon', kind: 'house', sketch: true,
      place: 'Mushroom Hollow', when: 'After dark',
      note: 'A faint glow under the cap after dark. By day it looks like any other mushroom, and seems content with that.',
      herbal: 'The old herbals never met the mooncap. In this garden it belongs to the Moon, like most things that glow after dark.',
      margin: { who: 'Fern', line: 'I’ve been examining this for quite some time. It’s made absolutely no effort to explain itself.' } },
    fern: { title: 'Broad fern', id: 'BOT-027', planet: 'mercury', kind: 'herbal', piece: 'a frond',
      place: 'The woods', when: 'Spring to autumn',
      note: 'Each new frond comes up curled tight, like the end of a violin, and takes about a week to unroll.',
      herbal: 'In the old herbals, the fern belonged to Mercury.' },
    ivy: { title: 'Ivy', id: 'BOT-028', planet: 'saturn', kind: 'herbal', piece: 'a sprig of ivy',
      place: 'Walls, stumps and tree trunks', when: 'All year',
      note: 'It holds on with small roots all along the stem, and it doesn’t let go for anyone.',
      herbal: 'In the old herbals, ivy belonged to Saturn.' },
    moonleafShrub: { title: 'Moonleaf shrub', id: 'BOT-029', planet: 'moon', kind: 'house', piece: 'a leaf',
      place: 'Under the trees', when: 'All year',
      note: 'A low cousin of the moonleaf tree, just the right height to hide a hatchling.',
      herbal: 'The old herbals never met the moonleaf. In this garden it belongs to the Moon, shrub and tree alike.' },
    berryBush: { title: 'Berry bush', id: 'BOT-030', planet: null, piece: 'a leaf',
      place: 'The edge of the woods', when: 'Late summer',
      note: 'Button visits it more than anyone, and leaves the most mess.' },
    vine: { title: 'Flowering vine', id: 'BOT-031', planet: null, piece: 'a flower from the vine',
      place: 'The cottage walls', when: 'Spring and summer',
      note: 'It has got as far as the upstairs window and shows no sign of stopping.' },
    moss: { title: 'Moss cushion', id: 'BOT-032', planet: 'saturn', kind: 'herbal', piece: 'a scrap of moss',
      place: 'Stones and old logs in the woods', when: 'All year',
      note: 'Soft enough to put a hand on, and cold underneath. It’s greenest just after rain.',
      herbal: 'In the old herbals, every kind of moss belonged to Saturn.' },
    cloudblossom: { title: 'Cloudblossom tree', id: 'T01', planet: 'jupiter', kind: 'house', tree: true, piece: 'a sprig of blossom',
      place: 'Round the cottage', when: 'Blossom in spring',
      note: 'Pink and cream blossom so thick the branches disappear under it. When it lets go, the path stays pink for days.',
      herbal: 'The old herbals never met the cloudblossom. In this garden it belongs to Jupiter, because it likes plenty of room.' },
    lanternWillow: { title: 'Lantern willow', id: 'T02', planet: 'moon', kind: 'borrowed', tree: true, piece: 'a strand of willow',
      place: 'By the water', when: 'All year',
      note: 'Long lavender strands that hang right down to the water and trail in it when the wind blows.',
      herbal: 'In the old herbals, the willow belonged to the Moon. The lantern willow trails its branches in the water the same way, so the Moon has it too.' },
    apple: { title: 'Orchard apple tree', id: 'T03', planet: 'venus', kind: 'herbal', tree: true, piece: 'an apple leaf',
      place: 'The Orchard', when: 'Blossom in spring, apples in autumn',
      note: 'No two trees in the row lean quite the same way. The apples come down on their own if you wait.',
      herbal: 'In the old herbals, the apple tree belonged to Venus.',
      margin: { who: 'Juniper', line: 'That tree’s always the first one I look at in spring. You can tell quite a lot from its branches before the leaves come through.' } },
    woodland: { title: 'Woodland tree', id: 'T04', planet: null, tree: true, piece: 'a leaf',
      place: 'The woods', when: 'All year',
      note: 'Tall enough that the top of it is mostly a matter of opinion.' },
    whispering: { title: 'Whispering tree', id: 'T05', planet: 'sun', kind: 'house', tree: true, piece: 'a leaf',
      place: 'Whispering Grove', when: 'All year',
      note: 'It grows at a lean, with nearly every branch on the side the light comes from. Its leaves rustle on the stillest days.',
      herbal: 'The old herbals never met the whispering tree. In this garden it belongs to the Sun, because it leans towards the light.' },
    moonleaf: { title: 'Moonleaf tree', id: 'T06', planet: 'moon', kind: 'house', tree: true, piece: 'a leaf',
      place: 'The edges of the woods', when: 'All year',
      note: 'Dark leaves with pale undersides. When the wind turns them over, the whole tree goes silver for a moment.',
      herbal: 'The old herbals never met the moonleaf. In this garden it belongs to the Moon. Turn a leaf over and you’ll see why.' },
    mittenSpruce: { title: 'Mitten Spruce', id: 'T07', planet: 'moon', kind: 'house', tree: true, piece: 'a sprig of needles',
      place: 'The woods, and one old one beside the path home from the Orchard', when: 'All year',
      note: 'Its branches are fat green mittens, and it keeps them on all winter. The young ones stand up straight. The oldest has flopped over at the top like a nightcap, and when the wind gets under it the whole tree wobbles as if somebody had tickled it.',
      herbal: 'The old herbals never met the Mitten Spruce. In this garden it belongs to the Moon, who likes the curtains drawn and a cushion just so. Look in the hollow at the bottom and you’ll find room for one.' },
  },
};

export const FROG = {
  first: 'A small frog sits on the pink lily, throat puffing. It holds very still while you look.',
  again: 'The pond frog, on its pink lily. It carries on, unbothered.',
  notYet: 'Just the pink lily. Nothing on it yet.',
  croak: 'A small croak from under the dock.',
};

export const HATCHLING = {
  // once, for one that hatched before the charts coloured its felt and marked it (D-025)
  felt: name => `${name}’s felt has taken on a little of each of you tonight. Pet it, then look closer to see where each part came from.`,
  // the first time in an evening it settles in its favourite spot (D-030)
  favourite: (name, spot) => `${name} has settled ${{ step: 'on the cottage step', jetty: 'at the end of the jetty', bench: 'at the dock bench', hilltop: 'at the top of the hill', chair: 'by Mrs. Birdsong’s chair', orchard: 'under the apple trees' }[spot]}. It seems to like it here best of anywhere.`,
  // the hollow at the foot of the old Mitten Spruce (D-121): the first time in an evening, and when it comes out again
  hollowIn: name => `${name} goes into the hollow, turns round, turns round again, and lies down.`,
  hollowOut: name => `${name} comes out of the hollow and catches you up. It smells of spruce.`,
  // once, for a garden whose hatchling first showed as the bunny stand-in and now has its own felt (D-024)
  becomes: (name, family) => `${name} looks more like itself tonight: a felt ${family}, the way your stars said.`,
  // never text for its feelings: these describe what it does, for readers with sound off
  pet: ['It leans into your hand and its ears go soft.', 'It squeezes its eyes shut, pleased.', 'One ear flicks, and it nudges your knee.'],
  hopUp: 'Your hatchling hops up into the space beside the Angler.',
  // Admire (founder, December 9, 2026): it sits up, turns slowly round for you and looks back. Each line
  // notices one thing the charts gave it; one that needs a trait it doesn't have is skipped.
  admire: [
    d => d.shy ? `You admire ${d.n}. It dips its head and turns slowly round.` : `You admire ${d.n}. It sits up very straight and turns slowly round, so you can see all of it.`,
    d => d.coat && `${d.n} sees you looking and ${d.shy ? 'dips its head' : 'lifts its chin'}. The light finds the ${d.coat} in its felt.`,
    d => d.mark && `You admire ${d.n}. It lifts its chin so you can see ${d.mark}.`,
    d => d.orn && `${d.n} turns slowly round, showing off the ${d.orn} in its ${d.ears}.`,
    d => `You tell ${d.n} it’s the loveliest little ${d.family} on the planet. It turns slowly round, then looks back at you as if to say: and you.`,
  ],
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
    'I listened for the frog. I think it was listening for me.',
    'I tried to carry the lantern light home in my paws. It got out on the way.',
    'The pond had the whole sky in it. I only drank a little.',
    'There is a hollow in the mitten tree. It is exactly my size.',
  ],
};

export const HINTS = {
  start: 'The lantern down by the pond is lit, over the rise. Tap the grass to walk there, or push the circle.',
  move: 'Drag in the circle to walk. Push further to jog.',
  tap: 'Tap people and things to say hello.',
  sit: 'There’s room on the bench. Sitting lets the evening go by.',
  home: 'When you’re ready, the cottage door takes you in for the night.',
  hill: 'A lamp has come on up the hill, along the path past the pond. Somebody is setting up a telescope.',
  orchard: 'The path home runs through the orchard. Give a tree a shake, or take an apple from the basket.',
  bond: 'Your Bond Book keeps what you learn about your hatchling. It’s down by the door, any time.',
  sleepy: 'Your hatchling is sleepy. Follow it home. It knows the way.',
  budling: 'Your budling can carry things now. Try giving it an apple from the orchard.',
};

// Growing up (design 5, "Budling"). Like its other lines, these say what it does, never what it feels,
// and nothing explains the wing buds.
// a wet day (D-128). It's Mrs. Birdsong who's in
export const WEATHER = { rain: 'It’s raining. There’s a window lit up on the hill.', snow: 'It’s snowing. There’s a window lit up on the hill.', rainOver: 'The rain has stopped.', snowOver: 'The snow has stopped.' };

// the waymarks (LM-03, D-130): what you make of one when you stop to look. The boards themselves never have words
export const WAYMARK_LINES = {
  cottage: 'A fish for the dock, a telescope for the hill, and an apple for the orchard.', dock: 'A telescope for the hill, an apple for the orchard, and a house for home.',
  hill: 'A fish for the dock, an apple for the orchard, and a house for home.', orchard: 'A fish for the dock, a telescope for the hill, and a house for home.',
  ribbon: 'A knitted ribbon, tied in a good firm knot. The path carries on past here.',
};

// Making tea at home (3.3): what to do with your finger, and what's said when there's nothing left to do
export const TEA_TEXT = { ring: 'Hold to pour, or tap to have it poured for you', pour: 'The kettle’s hot. Hold your finger on the cup, and let go whenever you like.', ready: 'Tea is ready.' };

// Carrying them (D-122): what each kind is like in your arms, and getting heavy
// Brushing (2.15). says: as the bristles find each part of it. own: what this kind has to add. manners: what it's like to brush, once you know it
export const BRUSHING = {
  button: 'Brush', hint: 'Brush it wherever you like.',
  says: {
    crown: n => `The top of the head. ${n} pushes back.`, cheek: n => `${n} turns its cheek so you can get at all of it.`, ear: n => `Behind the ears. ${n} leans so far over that it nearly tips up.`,
    tummy: n => `${n} would like you to do the tummy again.`, side: n => `All the way down. ${n} leans on the brush.`, tail: n => `The tail has ideas of its own.`, paw: n => `${n} lends you a paw.`,
    giggle: n => `${n} holds out as long as it can, and that isn’t long.`, moth: n => `${n} has seen a butterfly. You may have to wait.`, landed: n => `${n} isn’t going to move. Not for anything.`,
  },
  own: {
    bear: { tummy: n => `That’s the place. One of ${n}’s back feet has started going.` },
    fox: { cheek: n => `Under the chin. ${n} puts it up as high as it goes.` },
    bunny: { crown: n => `${n} goes flat, ears and all. That’s as pleased as bunnies get.` },
    axolotl: { ear: n => `The frills open one after another, like somebody thinking.` },
  },
  manners: {
    melts: n => `${n} would stay here until the stars came out.`, proud: n => `${n} holds still and turns, so you can do the other side.`,
    ticklish: n => `${n} is trying very hard to keep still.`, plays: n => `${n} thinks the brush is a game. You can still get a few strokes in.`,
  },
  after: { melts: n => `${n} is very soft, and knows it.`, proud: n => `${n} looks over its own shoulder to see how it came out.`, ticklish: n => `${n} shakes itself all over, and is exactly as fluffy as before.`, plays: n => `${n} is half brushed, and off to see about that butterfly.` },
};
// Lying in the grass (2.15). The clouds come over in this order, and each is the shape its line says (app/clouds.js)
export const RESTING = {
  noRoom: 'There isn’t room to lie down here. A few steps along, perhaps.',
  down: {
    hatchling: {
      bear: n => `${n} sits, leans back to look, and keeps going.`,
      fox: n => `${n} goes round once, as if the grass were a basket, and rolls in beside you.`,
      bunny: n => `${n} puts its front half down, and then its back half, with the feet kicked out behind.`,
      axolotl: n => `${n} tips slowly over backwards, like somebody getting into a bath.`,
    },
    budling: {
      bear: n => `${n} lies back with its feet up. You feel it in the ground.`,
      fox: n => `${n} goes round once, stretches out as long as it gets, and puts its chin up.`,
      bunny: n => `${n} looks at the grass for a bit, and then falls over into it. Rabbits do.`,
      axolotl: n => `${n} pours itself out flat beside you.`,
    },
  },
  clouds: [
    () => 'That one’s a teapot. You can see the spout.',
    n => `And there’s a snail. ${n} saw it first.`,
    () => 'A little boat, going nowhere much.',
    n => `A whale. ${n} thinks it’s a large fish, and you leave it at that.`,
    () => 'The last one’s a hare. Then they’re only clouds again.',
  ],
  stars: [
    n => `You pick a star each. ${n} picks a big one.`,
    () => 'One of them’s a bit yellower than the rest.',
    n => `${n} has lost its star, and picks another.`,
  ],
  rain: 'A drop lands on your nose. Time to get up.',
  buttons: { down: 'Lie in the grass', up: 'Get up' },
};
export const CARRYING = {
  up: {
    bear: n => `${n} goes heavy against your chest, like a sandbag that likes you.`,
    fox: n => `${n} pours itself round your neck like a scarf and looks out from your shoulder.`,
    bunny: n => `${n} puts its chin on your shoulder to watch where you’ve been.`,
    axolotl: n => `${n} is all slither, like wet soap. You keep both hands under it.`,
  },
  drowsy: n => `${n} blinks slowly. It’s the walking that does it.`,
  asleep: n => `${n} has gone twice as heavy. It’s asleep. You could carry it home.`,
  asleepHere: n => `${n} has gone twice as heavy. It’s asleep.`,
  home: n => `You hold ${n} a little closer and turn for home.`,
  tooBig: n => `The front half of ${n} comes up. The rest of it stays where it is.`,
  noRoom: 'There isn’t room to bend down here. A few steps along, perhaps.',
  full: n => `Your arms are full of ${n}.`,
  asleepIn: n => `${n} has gone twice as heavy. It’s asleep.`,
  beside: n => `${n} looks up at you.`,
  card: n => `${n} is quite comfortable where it is.`,
  tucked: n => `You lay ${n} in its own bed. It wriggles into the middle, sighs, and sleeps on.`,
  tuckedAwake: n => `You tuck ${n} into its bed. It means to stay awake, and doesn’t.`,
  woken: n => `${n} stretches to the ends of its toes and climbs out to find you.`,
  along: n => `${n} hears the door and comes along, still warm from its bed.`,
  buttons: { up: 'Pick up', down: 'Put down', home: 'Carry home', tuck: 'Tuck it in', wake: 'Wake it gently' },
};

export const GROWTH = {
  sleepy: n => `${n} yawns, so wide its ears go back. It blinks at you slowly, then looks towards home.`,
  waits: 'It sits down on the path to wait for you, eyes half shut.',
  cushion: n => `${n} climbs onto its cushion by the door, turns round three times and lies down, very nearly asleep.`,
  tuck: n => `You tuck the blanket round ${n}. It sighs, one ear twitches, and it’s asleep.`,
  asleep: 'It’s fast asleep. One ear twitches.',
  stay: 'You leave it sleeping by the door.',
  bedtime: 'You could turn in now, and see it in the morning. Or let it sleep and carry on with your evening. It will still be asleep by the door when you come back.',
  // waking up bigger: after a bedtime-to-morning, or on the next visit
  morning: 'Morning. Something on the cushion by the door is still asleep, and there seems to be rather more of it.',
  nextVisit: n => `${n} is still asleep on its cushion by the door. There seems to be rather more of it than you remember.`,
  stretch: 'It stretches, the long sleepy stretch you know, and goes on stretching. It’s bigger.',
  examine: 'It looks down at its paws, turns one over, then peers round at its back.',
  buds: (a, b) => `Two small buds have come up on its back in the night, ${a === b ? `both ${a}` : `one ${a}, one ${b}`}. When it turns to look at them, they turn too.`,
  measure: 'It backs up against the doorframe and stands very straight. You pencil a new line above the first one, and the date.',
  day: 'The day goes by round the garden, the way days do.',
  // carrying (design 5: "The budling can now carry things")
  carry: ['Your budling takes the apple in its mouth, very carefully, and carries it about with its chin up.', 'Your budling takes the apple and trots along beside you with it.'],
  // the hollow in the old Mitten Spruce, now that it has grown (D-121)
  hollowIn: name => `${name} is bigger than the hollow now. It goes in as far as it can, and sleeps half in and half out.`,
  carryDown: 'It sets the apple down in front of you, then gets on with eating it.',
  fetch: 'Your budling picks up the windfall in its mouth and brings it over to you.',
  fetchGiven: 'It drops the windfall at your feet. You pick it up.',
  // its own voice, waiting on each return, before the hatchling ones come round again
  diary: [
    'I woke up and my feet were further away.',
    'Something on my back moves when I am happy. I keep turning round to catch it.',
    'I carried a leaf all the way to the step. Nobody asked me to.',
  ],
};

// the orchard (new, D-023): what a shake brings down in each real season, the stored apples, and the
// hatchling with an apple. Like the hatchling's other lines, these say what it does, not what it feels.
export const ORCHARD_TEXT = {
  shake: {
    spring: ['Blossom comes down all round you. Your hatchling sneezes.', 'A shower of petals. A few stay caught on your hatchling.', 'The whole tree lets go of a little blossom, and keeps the rest.'],
    summer: ['The leaves hush. The little green apples hold on. They aren’t ready yet.', 'A few leaves come down, and nothing else. The apples are still small and hard.'],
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
  saved: 'Your garden’s saved.', pretend: 'This garden’s pretend, so nothing’s kept.', rest: 'Rest longer', up: 'Get up', out: 'Stay out a little longer', go: 'Save, then the title', again: 'Goodnight',
  lines: (s) => [
    s.frogFound ? 'The pond frog is in your field journal.' : 'The frog will be on its lily again at dusk.',
    s.satTogether ? 'You watched the light go from the Angler’s bench.' : 'The Angler’s bench has room, when you want it.',
    s.looked ? 'You looked through Mrs. Birdsong’s telescope.' : s.metBirdsong ? 'Mrs. Birdsong was up on the hill with her telescope.' : null,
    s.apple ? 'Your hatchling had an apple in the orchard.' : null,
    s.tucked ? 'Your hatchling is asleep on its cushion by the door.' : null,
    s.grew ? 'There’s a new pencil mark on the doorframe.' : null,
    'The Angler will be at the dock tomorrow.',
  ].filter(Boolean),
};

// Button, her songbird. He's described and never translated (Volume I, "Button", section B). Each line shows at most once
// an evening, and only when you say hello to him. All canon but `first` and `asleepLate`.
export const BUTTON = {
  first: 'This is Button, Mrs. Birdsong’s songbird. He looks you over with one eye.',
  tucked: 'Button glances up. One foot stays tucked.',
  asleep: 'One eye opens. The other gets the afternoon off.',
  asleepLate: 'One eye opens. The other has already gone to bed.',
  pebble: 'Button has a pebble under one foot. Clutched tight, it looks quite dull.',
  // what you can ask him, and what the narrator says of his answers (Volume I, section E)
  questions: { found: 'What did you find?', again: 'Can I see it again?', room: 'Room for one more?' },
  asked: {
    found: ['There’s a pale fleck underneath. He gets off it, just long enough for you to see.'],
    again: ['One nudge, and it goes a little too far.', 'This time he keeps one foot behind it.'],
    room: ['He moves a bird’s width. Then he looks at you, and moves a good deal further.'],
  },
  // his Look Closer page (Volume I, section G). `now` is only ever what he's really doing
  notes: {
    sub: 'Mrs. Birdsong’s songbird',
    look: 'Russet and cream felt, with a tuft that stays up while he does. Someone has stitched all the way round his wings in lavender.',
    haunts: 'Her hat, the back of the empty chair, and one particular pebble.',
    likes: 'A broad, dry perch. A bit of sun on one tucked foot. Finding out whether a thing will do something twice.',
    her: 'When her finger goes up, he settles in for a long one. When she lets someone else finish, one eye opens.',
    fleck: 'He once turned a dull pebble over for you. The bright bit was underneath.',
    now: {
      hat: 'On her hat, keeping an eye on things.', tucked: 'One foot tucked. One eye open.', asleep: 'Asleep, with his tuft down.',
      pebble: 'Busy with his pebble.', beside: 'Sitting by his pebble. Neither of them is doing anything.', chair: 'On the empty chair, as if it had been left for him.', flying: 'On his way somewhere.',
    },
  },
  beside: 'The pebble lies still. Button settles beside you.',
};

// Mrs. Birdsong on the stargazing hill. Lines are canon from Volume I ("Mrs. Birdsong", sections B–E and
// the household mystery) unless marked new; new lines follow her voice rules. Her ordinary pool keeps
// her rough 70/30 everyday-to-guidance rhythm. The chart question (D-022) is always on offer once there are charts.
export const BIRDSONG = {
  name: 'Mrs. Birdsong',
  voice: 'birdsong',
  // her Look Closer page. The lines in her own words are canon (Volume I, "Look Closer, example copy"). `growl` waits until
  // she's told you that story, and `now` is only ever what she's really doing. The household mystery stays off it
  notes: {
    sub: 'The hill’s astronomer',
    place: '“Up on the hill. There’s good light here for very small stitches.”',
    look: 'Honey hair going silver, wound into two buns. Round brass glasses, which she mostly looks over. One cuff has been mended, and the back is the neat side.',
    likes: 'Strong tea. A repair that holds. A whodunit nobody could have guessed.',
    button: 'He rides on her hat, and puts his head under a wing when she stops to argue with the book.',
    growl: '“My granddaughter does the original growl. Mine is a fair imitation.”',
    now: { knit: 'Knitting, with one eye on the path.', book: '“The dog has given evidence. I have my doubts about the uncle.”', scope: 'At the telescope, with one hand on the brass.', walk: 'Up and about.' },
  },
  // first meeting and later ones (B: affection, unfamiliar visitor / familiar company)
  welcomeFirst: { knit: 'Come where I can see you. There. It’s lovely to have a face above the knitting.', read: 'Oh, I’m glad you came up.' },
  welcomeFamiliar: { knit: 'Oh, I’m glad you came up.', read: 'I’ve been wanting to tell you this bit.', readAside: 'She finds her place.' },
  // at the telescope (B: concentrating), then the look she offers once it's clear (new, guidance)
  scope: 'A moment. It’s just coming clear.',
  scopeSeen: 'Mrs. Birdsong has one eye to the telescope. Her other hand turns a brass knob, a hair at a time.',
  scopeDone: 'She straightens from the eyepiece, pleased with something.',
  invite: 'There. Come and have a look. Mind the brass, it’s cold.',
  inviteAction: 'Have a look',
  // some evenings, once the telescope's done with, she asks you into the Nest (nestVisit.js). You never see inside. New lines, for Serena to read.
  // Nothing here may hint at anybody else in there, and nobody's shadow or voice is mentioned but hers (D-101)
  nest: {
    settles: 'She sits down again, but she doesn’t pick anything up. She’s looking over at the Nest.',
    ask: { both: 'That’s me done with the sky. There’s a new jar of marmalade in there, and I can’t get through it alone. Come in for a bit, the pair of you.', you: 'That’s me done with the sky. There’s a new jar of marmalade in there, and I can’t get through it alone. Come in for a bit.' },
    go: 'Go in with her', still: 'Is there still marmalade?', leave: 'Say goodnight',
    outside: [
      { at: 1.6, text: 'The door shuts. Her boots go out on the step, and the kettle goes on.', sound: 'nest-kettle' },
      { at: 9, text: 'From out here it’s only a murmur, and a spoon going round a cup.', voice: true, sound: 'nest-spoon', after: 1.2 },      // once she's said it
      { at: 17, text: 'Mrs. Birdsong laughs at something. The lid goes back on the jar, and comes off again.', voice: true },
    ],
    marmalade: { both: 'You come out with marmalade on your sleeve. {n} has it on its whole face.', you: 'You come out with marmalade on your sleeve.' },
  },
  notNow: 'Not now',
  lookAction: 'Look through the telescope',
  sitsDown: 'She settles back into her chair and picks up where she left off.',
  // face and gesture name how she says it (core/acting.js); beats do the same for each sentence in turn, as the pages go by.
  // ordinary lines, in turn and never the same one twice running; `with` limits a line to what she's
  // holding. Seven everyday, two guidance (new, true sky tips); the telescope invitation is the third.
  ordinary: [
    { text: 'Would you look at the back of that seam? Quite pleased with it.', with: 'knit', gesture: 'mend' },
    { text: 'This cup cools quicker if I’ve a story to tell. I timed it twice. Both times I forgot to drink it.', beats: ['glad', 'doubt', 'laugh'] },
    { text: 'The first star out is very often a planet. It’s the one that doesn’t twinkle.', guide: true, gesture: 'thought' },
    { text: 'I tried knitting a pocket big enough for a book. It pulled my cardigan down on one side. Excellent bookmark, though.', beats: ['neutral', 'doubt', 'laugh'] },
    { text: 'My granddaughter’s girlfriend asked for my bad baking recipe. Said it was the only cake that travelled in the post. Sensible girl.', beats: ['neutral', 'laugh', 'glad'] },
    { text: 'I saw the fish come up. What it made of the evening is its own business.', face: 'doubt' },
    { text: 'For the faint ones, look a little to one side. They come out when you stop staring.', guide: true, gesture: 'thought' },
    { text: 'I like this light for mending. I can see which bit of the hole is my fault.', with: 'knit', face: 'mend' },
    { text: 'My grandson chose his own name. Took him most of a summer and two library cards. He got it exactly right.', beats: ['neutral', 'finish', 'glad'] }, // new
    { text: 'I had a theory the left sleeve wears out first, being the one under the book. Switched arms for an afternoon. It was the chair all along. I owe the book an apology. I have very little to say to the chair.', beats: ['thought', 'neutral', 'doubt', 'glad', 'finish'] }, // new setup, canon ending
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
    cuff: { ask: 'Why turn the cuff inside out?', answer: 'That’s where all the work is. The outside looks very fine for something that contributed so little.', beats: ['mend', 'laugh'] },
    dog: { ask: 'Why are you doing that voice?', answer: 'It’s the dog’s evidence. Perfectly good evidence. You’ll have to excuse the growl.', beats: ['doubt', 'finish', 'laugh'] },
    dogFirst: { ask: 'Who did the voice first?', answer: 'My granddaughter. Had us all growling by supper. Pass the butter sounded quite menacing.', beats: ['glad', 'laugh', 'doubt'] },
    finish: { ask: 'Do you ever let anybody finish a story?', answer: 'My granddaughter got through a whole chapter once. I had a row of buttonholes to count.', beats: ['glad', 'laugh'] },
    mystery: { ask: 'Where is Mr. Birdsong?' },
  },
  // volunteered once on a later visit after the cuff answer, with the cuff in view (E)
  cuffLater: 'Wore it the other way this morning. Thought the stitches deserved an outing.',
  // new: the first evening she sees it after it has grown (design 5: "it needs a bigger sweater")
  budling: 'Well, look at you. I had a little sweater on the needles for you, and it won’t go near you now. I’ll pull it back to the cuff and start a bigger one.',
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

// The hatchling's quirks (design 4, "Hatchling to Budling"; D-032): what it does, what you can do about
// it, and the Bond Book page that explains it. Each quirk comes from a square or an opposition between the
// two charts, named for the planet in it that shapes the behaviour (quirks.js). Hard aspects give quirks,
// never penalties: every line here is fond. {n} is the little one's name. Like its other lines, the
// captions say what it does, for readers with the sound off.
export const BOND = {
  title: 'Bond Book',
  kinds: {
    showoff: { title: 'It wants you to watch',
      observe: '{n} does a little spinning hop, then looks straight at you to see whether you saw. It does it again, in case you didn’t.',
      respond: 'Clap for it',
      resolve: 'You clap. {n} does one more, the best one yet, and comes to lean on your ankle.',
      does: 'When it can do something, it has to show someone, and the someone is you. It will do it again until you notice.',
      square: 'the shine needs a witness, so {n} does its trick and then checks that you saw.',
      opposition: 'the shine always has an audience across the room, so {n} plays to your side of it.' },
    circles: { title: 'It turns round three times before it settles',
      observe: '{n} turns round on the spot, once, twice, three times, lies down, then gets up and starts again. The ground isn’t right yet.',
      respond: 'Wait for it',
      resolve: 'You wait. On the third turn it finds the place, folds itself down with a sigh and looks up at you.',
      does: 'Wherever you stop, it has to make the spot its own before it can rest: three turns, a flop, and sometimes all of it again.',
      square: 'home takes a little arranging first, so {n} turns round until the spot is right.',
      opposition: '{n} is pulled towards here and towards somewhere else, so it turns until the two agree.' },
    chatter: { title: 'It answers back',
      observe: 'The frog croaks. {n} trills straight back at it. The frog croaks again. So does {n}.',
      respond: 'Listen',
      resolve: 'You stay and listen. Croak, trill, croak, trill, then a long pause, as if they’ve both said exactly what they meant.',
      does: 'If something talks, it talks back: the frog, the kettle, the wind in the telescope. It likes the last word, and it’s very polite about it.',
      square: 'every conversation turns into a small friendly debate, so no croak goes unanswered.',
      opposition: 'every conversation happens across a room, so {n} calls back to whatever is calling.' },
    preen: { title: 'It tidies its ears after every cuddle',
      observe: '{n} sits down and smooths its ears, one and then the other, very carefully, as if your hand left them out of place.',
      respond: 'Tell it it looks lovely',
      resolve: '{n} stops halfway through, gives a small wriggle, and leaves the last ear as it is.',
      does: 'It loves a cuddle and it loves looking just so, and it can’t have both at once, so every cuddle is followed by a tidy.',
      square: 'being held and being neat take turns, so every cuddle is followed by a tidy.',
      opposition: 'the cuddle sits at one end and the mirror at the other, so {n} goes from one to the other and back.' },
    pounce: { title: 'It chases its own tail',
      observe: '{n} has spotted its tail. It spins after it, round and round, and nearly has it, and doesn’t.',
      respond: 'Wiggle your fingers',
      resolve: 'Your fingers are much more interesting than a tail. {n} pounces at your feet and stays there, ears every which way.',
      does: 'Anything that moves has to be caught, including the parts of itself that follow it about.',
      square: 'there is always a corner to turn, so {n} turns and turns after whatever is just out of reach.',
      opposition: 'the thing it wants is always on the other side, so {n} chases round to get there.' },
    tiptoe: { title: 'It has to see over everything',
      observe: '{n} hops up as high as it can at the top of the hill, again and again, to see further. The sky goes on past where it can reach.',
      respond: 'Look where it’s looking',
      resolve: 'You look out with it, over the trees and the pond to where the planet curves away. {n} stops hopping and sits beside you.',
      does: 'Wherever there is a top of something, it wants to be on it, looking further.',
      square: 'there is always a little more just out of sight, so {n} reaches for it.',
      opposition: 'the far side of everything is in view, so {n} has to look over to it.' },
    stillness: { title: 'It can keep still longer than anyone',
      observe: '{n} goes perfectly still, watching the float the way the Angler does. Not even an ear moves.',
      observePad: '{n} goes perfectly still, watching the pink lily. Not even an ear moves.',
      resolvePad: 'You keep still. The lily pad stirs. {n} gives one tiny squeak, then goes still again.',
      respond: 'Keep still with it',
      resolve: 'You keep still. The float bobs, once. {n} gives one tiny squeak, then goes still again.',
      does: 'When something is worth waiting for, it can wait longer than anyone, and it learned how from watching the Angler.',
      square: 'the waiting takes a little effort, so {n} holds itself very carefully still.',
      opposition: '{n} learned its patience by watching someone else’s, the way the Angler watches the float.' },
    zoomies: { title: 'It gets the zoomies',
      observe: 'Out of nowhere {n} is off, racing a wide loop round you, ears flat, then back the other way, faster.',
      respond: 'Open your arms',
      resolve: 'You crouch with your arms open. {n} comes round once more and runs straight into them, out of breath.',
      does: 'Every so often a burst of something goes through it and it has to run it off, then it comes back to you to stop.',
      square: 'it all happens suddenly, a jolt round a corner, and off {n} goes.',
      opposition: '{n} goes a long way out and comes back again, in one big loop.' },
    staring: { title: 'It sees something in the water',
      observe: '{n} has stopped at the edge of the pond and is staring into the water, perfectly still. There’s nothing there that you can see.',
      respond: 'Look too',
      resolve: 'You crouch and look with it. A ring spreads across the water from nowhere. {n} looks up at you, then back at the ring.',
      does: 'It sees things in water that nobody else can, and waits for them politely.',
      square: 'the dreaming is a little more real than it ought to be, so {n} watches the water for it.',
      opposition: 'the dream sits on the far side of the glass, so {n} waits at the edge for it.' },
    digging: { title: 'It digs for buried things',
      observe: '{n} is digging under the apple trees, earth flying, nose right down in the hole. It’s looking for something.',
      respond: 'Kneel and look',
      resolve: 'You kneel. A little hollow, with nothing in it but roots. {n} pats the earth back down very carefully, as if that was exactly what it was after.',
      does: 'It’s sure the best things are underneath, and it likes to check.',
      square: '{n} has to dig at things until it knows what is under them.',
      opposition: 'the answer is always on the other side, so {n} goes down to look.' },
  },
  // The Almanac Tale (Celestial Storybook English 4A.06): the planets told as people with fixed temperaments,
  // straight from the cast sheet in 4A.11, whose planet first, the habit growing out of the tale, the real term
  // last. The Midheaven has no temperament in the chapter, so it is named and not described.
  tale: {
    frame: 'There’s an old way of talking about the sky as though the planets were people.',
    opening: 'In the old telling, ',
    temperament: {
      sun: 'the Sun likes to be where it can be seen', moon: 'the Moon likes the curtains drawn and a cushion just so',
      mercury: 'Mercury can’t leave a message unanswered', venus: 'Venus likes something sweet and would rather not wait for it',
      mars: 'Mars wants to see what’s going on outside', jupiter: 'Jupiter likes plenty of room',
      saturn: 'Saturn likes things done in the proper order', uranus: 'Uranus rearranges the furniture without warning',
      neptune: 'Neptune leaves the window open to hear the rain', pluto: 'Pluto keeps the deepest pocket',
      asc: 'the rising sign is the front door, how a home looks to someone walking up the path',
    },
    label: { asc: 'rising sign' },
    away: { square: 'a quarter-turn from', opposition: 'straight across the table from' },
    term: { square: 'Astrologers call this a square.', opposition: 'Astrologers call this an opposition.' },
  },
  // a garden without three squares or oppositions between its charts: honest stand-ins (design 4)
  symbolic: 'Your two charts don’t have enough squares and oppositions between them to give it three quirks, so this one is simply its own: a stand-in, not a reading.',
  loose: 'It leans on a Moon that needs a birth time, so hold this one loosely.',
  found: 'A new page in your Bond Book',
  unfound: 'A page still to find. Keep it company, and it will show you.',
  all: n => `Every page found. You understand ${n} a little better than you did.`,
  some: (k, total) => `${k} of ${total} pages found.`,
  none: n => `Nothing here yet. Keep ${n} company. It has a few habits of its own to show you.`,
};

// Your own Look Closer page: only what anyone could see by looking (game design, the spotlight stage). Never a name, a birthday or a chart.
// It describes the one outfit there is. Getting dressed (2.17) will need a line for each
export const YOU = {
  name: 'You',
  sub: 'Just as you are',
  hair: {      // one for each style (HAIR, core/you.js), true in every colour
    buns: 'Two buns of yarn, wound round and round. A few curls wouldn’t go in.',
    afro: 'A big round Afro, all in tight curls of yarn. It’s wider than your shoulders.',
    puffs: 'Two Afro puffs, with a neat parting between them. A few curls got away.',
    locs: 'Locs, thick and soft, down past your chin. A few have gold thread wound round them.',
    braids: 'Box braids, three strands each, over and under. Most are tied off with gold thread.',
    cornrows: 'Cornrows, plaited close to your head and wound into a round bun at the back.',
    crop: 'Short coils of yarn, all over. They stop just above your ears.',
    fade: 'Short coils of yarn on top. The sides get shorter and shorter until there’s only you.',
    shaved: 'Clipped very short all over, and soft as a peach.',
    curls: 'Loose curls of yarn, with little ringlets by your cheeks.',
    waves: 'Soft waves of yarn, parted in the middle and curled up at the ends.',
    straight: 'Long straight strands of yarn, down your back. One is tucked behind your ear.',
    bob: 'A round bob in thick strands of yarn. The fringe stops just above your eyes.',
  },
  look: [
    ['Face', 'Soft wool, warmer at the cheeks. The smile is one small piece of brown thread.'],
    ['Shoes', 'Brown felt, sewn all the way round in gold.'],
  ],
  clothes: {      // by what's being worn, from OUTFITS in you.js
    default: [['Jumper', 'Mauve, in a good thick knit, with the collar folded over.'], ['Trousers', 'Plum felt, with gold stitching down both sides.']],
    'star-sweater': [['Jumper', 'Sage green, in fat stitches, with a cream star sewn on the front.'], ['Trousers', 'Brown corduroy, turned up at the ankles.']],
    'blue-jumpsuit': [['Jumpsuit', 'Blue denim felt, with paler sleeves and a belt tied at the front.'], ['Star', 'A small brass star, pinned over your heart.']],
    'green-overalls': [['Overalls', 'Moss green felt with wooden buttons and a cream star stitched on the pocket.'], ['Shirt', 'Soft cream wool with long sleeves.']],
    'golden-pinafore': [['Pinafore', 'Buttercup felt with a wooden button on each strap, front and back.'], ['Embroidery', 'Little cream daisies and olive leaves round the hem.']],
    'embroidered-cardigan': [['Cardigan', 'Six wooden buttons and little flowers sewn into purple wool.'], ['Skirt', 'Dusty rose felt, folded into pleats.']],
    'star-hoodie': [['Hoodie', 'Mossy sage fleece with a cream star and a pocket for both hands.'], ['Trousers', 'Soft oatmeal felt with turned cuffs.']],
  },
  jam: ['Sleeve', 'A little marmalade, from tea with Mrs. Birdsong.'],      // only while it's there
};
