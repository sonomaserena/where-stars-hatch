// Test scenarios and current founder checklists. A retired checklist keeps its scenario and comparisons.
import { DOOR_PAIRS, walkingPairs, anglerTime, LOOKS, movesOf, CHOICES, cleanChoices } from './tryout.js';

// Alongside the current art check, both automated routes use a fresh pretend garden.
export const SPEED_CHECK = 'Start with a cool phone, Low Power Mode off and no recording. Each test reopens in a winter garden. Keep the game in view, then copy the speed report.';

// Getting dressed (2.17). dress and older are what to do while you're dressing and on an older garden's title. steps come after, in the garden.
const deep = { skin: 'deep', hair: 'crop', haircolour: 'natural-black', outfit: 'default', brow: 'thick', freckles: 'bridge', beautyMark: 'mouth' };
export const FEATURES = typeof HOST === 'undefined' || HOST === 'web' ? [{
  // the card that follows along says what to do next (TEATIME in tryout.js). Again starts the same cup over
  id: 'tea', title: 'Tea at home', tab: 'Places', tea: true, retired: true,
  start: cleanChoices({ family: 'bunny', age: 'hatchling', place: 'cottage', evening: 'pause', weather: 'dry', light: 'afternoon', clock: 'hold', tea: 'make' }),
  steps: [
    { title: 'Look round the kitchen. Make tea, then step back.', patch: { tea: 'make' }, play: true },
    { title: 'Try the easy pour.', patch: { tea: 'easy' }, play: true },
    { title: 'Change your mind half-way. Can you still get past the little bed and up to yours?', patch: { tea: 'leave' }, play: true },
    { title: 'The easy pour again, with less motion. Is it still plain that tea’s ready?', patch: { tea: 'quiet' }, play: true },
    { title: 'The new things. Do they look as if they belong? Next thing shows all four.', patch: { tea: 'look' }, play: true },
  ],
}, {
  // the card that follows along says what's on the door (DOOR in tryout.js). Every pair is a fresh pretend one
  id: 'our-door', title: 'Our door', tab: 'Places', door: true, retired: true,
  start: cleanChoices({ ...DOOR_PAIRS[0][1], place: 'doorstep', evening: 'pause', weather: 'dry', light: 'afternoon', clock: 'hold', door: 'look' }),
  steps: [
    { title: 'Can you see both stars, with gold all the way round them?', patch: { ...DOOR_PAIRS[0][1], door: 'look', light: 'afternoon' }, play: true },
    { title: 'Another pair with the same two colours. Can you tell what changed?', patch: { ...DOOR_PAIRS[1][1], door: 'look', light: 'afternoon' }, play: true },
    { title: 'Lavender on a lavender door. Do both stars still stand out? Next pair shows the others.', patch: { ...DOOR_PAIRS[4][1], door: 'look', light: 'afternoon' }, play: true },
    { title: 'Watch the door open and shut. Do the stars stay on it?', patch: { door: 'open', light: 'afternoon' }, play: true },
    { title: 'Come home after dark. Can you still tell the two stars as you reach the door?', patch: { door: 'dark', light: 'dusk' }, play: true },
  ],
}, {
  // the same evening as The Nest → She asks you in (D-156), with the kettle and the spoon through the wall (2.9, D-191)
  id: 'nest-sounds', title: 'The Nest’s kettle and spoon', tab: 'Folk', folk: 'bird', retired: true,
  start: cleanChoices({ family: 'fox', age: 'hatchling', place: 'nest', nest: 'invite', evening: 'pause', light: 'dusk', clock: 'hold' }),
  steps: [
    { title: 'Hide the controls, tap Mrs. Birdsong and go in with her. Listen for the kettle, then the spoon. Say goodnight while it’s still going round. Does it stop? And are they too loud, too faint, or right?', patch: {}, play: true },
  ],
}, {
  // the card that follows along says what's happening (TOGETHER in tryout.js). Again and Next animal start the same thing over
  id: 'affection', title: 'Time together', tab: 'Animals', affection: true, retired: true,
  start: cleanChoices({ family: 'fox', age: 'hatchling', place: 'garden', evening: 'pause', weather: 'dry', light: 'afternoon', clock: 'hold', affection: 'lie' }),
  steps: [
    { title: 'Lie back until you’ve seen two clouds, then Get up. Next animal goes through all eight.', patch: { affection: 'lie', manner: '' }, play: true },
    { title: 'Brush it with your finger. Does it lean into the brush?', patch: { affection: 'brush', manner: 'melts' }, play: true },
    { title: 'This one would rather play. Wait for the butterfly.', patch: { affection: 'brush', manner: 'plays' }, play: true },
  ],
}, {
  // the card that follows along says what's happening (CARRIED in tryout.js). Again and Next animal start the same moment over
  id: 'carrying', title: 'Carrying them', tab: 'Animals', carry: true, retired: true,
  start: cleanChoices({ family: 'fox', age: 'hatchling', place: 'garden', evening: 'pause', weather: 'dry', light: 'afternoon', clock: 'hold', carry: 'lift' }),
  steps: [
    { title: 'Look all round it, walk, turn and stop. Then Put down, and Next animal.', patch: { carry: 'lift' }, play: true },
    { title: 'It’s nodded off. Tap Carry home, and see it into bed.', patch: { carry: 'home' }, play: true },
    { title: 'It’s grown. Does only the front half leave the ground?', patch: { carry: 'big' }, play: true },
  ],
}, {
  // game: played with the little card that follows along (test-drawer.js), not with the panel open
  id:'copycat',title:'Copycat',tab:'Animals',retired:true,game:'copy',
  start:cleanChoices({...walkingPairs[0],place:'dock',evening:'first',weather:'dry',light:'afternoon',clock:'hold',pebble:'close',closeGame:'copy'}),
  steps:[
    {title:'Tap Play Copycat, then tap yourself to turn round. Your little one gets it wrong. Turn again. Do you see it look pleased?',patch:{pebble:'close'},play:true},
    {title:'Tap Next animal. This time slide across yourself, and leave half-way. Are you back where you were? Walk, then try Photo.',patch:{pebble:'close'},play:true},
    {title:'The same game out in the garden, with its button. Which would you rather have?',patch:{pebble:'garden'},play:true},
    {title:'Only if you feel like it. Measure plays by itself for about three minutes, then gives you a report to copy.',patch:{pebble:'close'},play:true,measure:true}
  ],
}, {
  id:'pebble',title:'Pebble',tab:'Animals',retired:true,game:'stone',
  start:cleanChoices({...walkingPairs[0],place:'dock',evening:'first',weather:'dry',light:'afternoon',clock:'hold',pebble:'garden',closeGame:'stone'}),
  steps:[
    {title:'Wait for the shy smile. Tap Again and roll it back outdoors.',patch:{pebble:'garden'},play:true},
    {title:'Join and tap. After the smile, walk, turn and try Photo.',patch:{pebble:'close'},play:true},
    {title:'Next animal. Slide, leave early or switch away mid-roll. Try muted and Reduce Motion.',patch:{pebble:'close'},play:true}
  ],
}, {
  id: 'nearby', title: 'Walking together B', tab: 'Animals', retired: true,
  start: cleanChoices({ ...walkingPairs[0], place: 'doorstep', pause: 'investigate', weather: 'dry', evening: 'first', light: 'afternoon' }),
  steps: [
    { title: 'Stand still and watch. It walks a little way off, sniffs, looks about and comes back.', patch: { pause: 'investigate' }, place: 'doorstep', play: true },
    { title: 'Stand still until its nose is down, then walk away. It should come along at once.', patch: { pause: 'investigate' }, place: 'doorstep', play: true },
    { title: 'Stand still and watch. It picks a spot and settles down. Tap Next animal to see the others.', patch: { pause: 'rest' }, place: 'doorstep', play: true },
    { title: 'Once it’s down, open Photo and tap its face to focus. It should stay just as it is.', patch: { pause: 'rest' }, place: 'doorstep', play: true },
    { title: 'Stand still. It stays beside you on purpose, and that’s all.', patch: { pause: 'quiet' }, place: 'doorstep', play: true },
    { title: 'Last one, just as it is in your own garden. Walk about, stop for half a minute, and see what it does.', patch: { pause: '' }, place: 'hill', play: true },
  ],
}, {
  id: 'walking-together', title: 'Walking together', tab: 'Animals', retired: true,
  start: cleanChoices({ ...walkingPairs[0], place: 'dock', weather: 'dry', evening: 'pause', light: 'afternoon' }),
  steps: [
    { title: 'Walk, then run past a tree by the pond. Stop and turn the view. Can you see both faces without your little one circling you?', patch: {}, place: 'dock', play: true },
    { title: 'Walk onto the jetty, turn back and walk away. Watch the paws and the space between you. Try each Walk together pair under Animals.', patch: {}, play: true },
    { title: 'Try Focus, Look here, Hold moment, move the view and let go. Try the timer and Look Closer, then walk on.', patch: {}, play: true },
    { title: 'Go inside together and come back out. Try Reduce Motion too. Tell me which animal and age, and where anything slid, jumped or got stuck.', patch: {}, place: 'doorstep', play: true },
  ],
}, {
  id: 'bunny-budling', title: 'The grown Bunny', tab: 'Animals', retired: true,
  start: cleanChoices({ family: 'bunny', age: 'budling', place: 'hill', weather: 'dry', light: 'afternoon', evening: 'pause', coatA: 'fire', coatB: 'water' }),
  steps: [
    { title: 'Only her hop is new. Walk slowly, then run. Does she gather, push off with both hind feet, and land on her front paws first? Is it a bunny’s hop now?', patch: {}, place: 'hill', play: true },
    { title: 'Turn in a circle, then stop suddenly, a few times. Does she land, keep her paws where they are, and sit? Do her ears follow and settle? She should never float.', patch: {}, place: 'hill', play: true },
    { title: 'Here she is as a Hatchling. Walk and run again, then go back to Budling under Age. Do they move like the same bunny?', patch: { age: 'hatchling' }, place: 'hill', play: true },
  ],
}, {
  id: 'bunny-budling-first', title: 'The grown Bunny, the first time', tab: 'Animals', retired: true,   // initial phone review January 1, 2027; third step accepted after hop correction
  start: cleanChoices({ family: 'bunny', age: 'budling', place: 'dock', weather: 'dry', evening: 'pause', coatA: 'fire', coatB: 'water' }),
  steps: [
    { title: 'Go close. Is this the Bunny you approved? Look at her face, her long ears and their plaited edge, her pom-pom and her two leaf buds.', patch: {}, view: 'Animal' },
    { title: 'Sage and butter yellow, at dusk, with the long tail. Still soft, still a bunny? Then try the other tails under Tail.', patch: { light: 'dusk', coatA: 'earth', coatB: 'air', tail: 'sweep' }, view: 'Animal' },
    { title: 'Walk, run, turn and stop. Do her paws stay where she puts them, and do her ears swing and settle like wool? Every hop should be short, and never look like flying.', patch: { light: 'afternoon', tail: 'short' }, place: 'hill', play: true },
    { title: 'Under Movement, choose Stretch and yawn, then Flicking its ears, then Settling down where it is. Do her ears hang, and stay clear of her cheeks and paws?', patch: {}, view: 'Animal' },
    { title: 'Choose Tall step below and stand still. Does she step high, gather herself, hop up with all four paws on the boards, and hop down again? Then Pebble: does it rest between both paws?', patch: { move: '' }, place: 'dock' },
    { title: 'Under Age, go back to Hatchling, then Budling. Does each one come back as you left it?', patch: {} },
  ],
}, {
  id: 'fox-budling', title: 'The grown Fox', tab: 'Animals', retired: true,
  start: cleanChoices({ family: 'fox', age: 'budling', place: 'dock', weather: 'dry', evening: 'pause', coatA: 'fire', coatB: 'air' }),
  steps: [
    { title: 'Go close. Is this the Fox you approved? Look at his face, his ears and their rope, his ruff, his brush and his two feather buds.', patch: {}, view: 'Animal' },
    { title: 'Lavender and sage, at dusk, with the long tail. Still soft, still a fox? Then try the other tails under Tail.', patch: { light: 'dusk', coatA: 'water', coatB: 'earth', tail: 'sweep' }, view: 'Animal' },
    { title: 'Walk, run, turn and stop. Do his paws stay where he puts them? Then stand still a while: he bows, wiggles and pounces. Every hop should be short, and never look like flying.', patch: { light: 'afternoon', tail: 'curl' }, place: 'hill', play: true },
    { title: 'Choose Tall step below and stand still. Does he step high, gather himself, spring up with all four paws on the boards, and hop down again?', patch: {}, place: 'dock' },
    { title: 'Now Pebble. Does it rest between both paws, up and down again? Then try the other three games.', patch: {}, place: 'dock' },
    { title: 'Under Age, go back to Hatchling, then Budling. Does each one come back as you left it?', patch: {} },
  ],
}, {
  id: 'axolotl-budling', title: 'The grown Axolotl', tab: 'Animals', retired: true,
  start: cleanChoices({ family: 'axolotl', age: 'budling', place: 'dock', weather: 'dry', evening: 'pause', coatA: 'water', coatB: 'earth' }),
  steps: [
    { title: 'Go close. Is this the Axolotl you approved? Look at his face, six frills, two lily buds and the cord along his fin.', patch: {}, view: 'Animal' },
    { title: 'Peach and butter yellow, at dusk, with the curled fin. Still soft? Then try the other fins under Tail.', patch: { light: 'dusk', coatA: 'fire', coatB: 'air', tail: 'curl' }, view: 'Animal' },
    { title: 'Walk, run, turn and stop. Do his paws stay where he puts them? Does his fin trail without catching his legs?', patch: { light: 'afternoon', tail: 'sweep' }, place: 'hill', play: true },
    { title: 'Choose Pebble below and stand still. Does it rest between both paws, up and down again? Then try the other three games.', patch: {}, place: 'dock' },
    { title: 'Now he paddles, by the dock. Does he float? He only does this here for now.', patch: { move: 'paddle' }, place: 'dock' },
    { title: 'Under Age, go back to Hatchling, then Budling. Does each one come back as you left it?', patch: { move: '' } },
  ],
}, {
  id: 'bear-budling', title: 'The grown Bear', tab: 'Animals', retired: true,
  start: cleanChoices({ family: 'bear', age: 'budling', place: 'dock', weather: 'dry', evening: 'pause' }),
  steps: [
    { title: 'Go close. Is this the Bear you approved? Is the wool a soft honey now, without the speckles?', patch: {}, view: 'Animal' },
    { title: 'The same look at dusk, in lavender and sage. Still soft?', patch: { light: 'dusk', coatA: 'water', coatB: 'earth' }, view: 'Animal' },
    { title: 'Walk, run, turn and stop. Do his paws stay where he puts them? Does he sit back down gently?', patch: { light: 'afternoon' }, place: 'hill', play: true },
    { title: 'Choose Pebble below and stand still. Does it rest in both paws? Are his two leaves clear of his head?', patch: {}, place: 'dock' },
    { title: 'Now Hide and seek, Copycat and Somebody in the pond. Does he still feel like your bear?', patch: {} },
    { title: 'Under Age, go back to Hatchling, then Budling. Does each one come back as you left it?', patch: {} },
  ],
}, {
  id: 'angler-winter', title: 'Angler’s winter', tab: 'Folk', folk: 'angler', retired: true,
  start: cleanChoices({age:'hatchling', arrive:'reeds', introductions:'known', weather:'dry', ...anglerTime('winter'), evening:'pause'}),
  steps: [
    { title:'Hide. Walk up to the bench. Knitted hat, scarf, mittens, coat? Is there line in his hands the whole time, and no rod?', patch:{} },
    { title:'Stand in front of him for a slow count of twelve. Rest, gather, guide, lay it down, look up. Does the line stay in one piece?', patch:{angler:''} },
    { title:'This one is held still. Pinch in. Do the sleeve, the hat ties and the scarf keep clear of each other?', patch:{angler:'lapGuide'}, view:'Resident' },
    { title:'Tap him partway through. Do his hands go quiet, and start again once you’ve finished talking?', patch:{angler:''}, view:'Play' },
    { title:'Hold on him for Look Closer, then tap him for a wave. Still him, in the face and the curls?', patch:{} },
    { title:'Under Resident, choose Making room. Then turn on Reduce motion in Garden. Hands at rest, line still there?', patch:{} },
  ],
}, {
  id: 'angler-day', title: 'Angler’s day', tab: 'Folk', folk: 'angler', retired: true,
  start: cleanChoices({age:'hatchling', place:'dock', evening:'pause', arrive:'reeds', introductions:'first', season:'summer', weather:'dry'}),
  steps: [
    { title:'Hide. Approach, leave and come back. One name? Quiet hands, feet down, no rod? Talk and hold for Look Closer.', patch:anglerTime('afternoon') },
    { title:'Fishing again? Ask about the frog. Take a photo and sit beside him.', patch:anglerTime('dusk') },
    { title:'Still beside you, gear put away? Stand up, walk up the hill and come back. Empty bench? Listen and tap the frog.', patch:anglerTime('night') },
    { title:'Come back down from the hill. Is he fishing again? Reload and check his name stays away.', place:'hill', patch:anglerTime('morning') },
    { title:'Choose Winter dusk under Schedule for a fresh garden. In Garden, turn on Reduce motion. Check the frog clue, bench and photo without a rod.', place:'dock', patch:{} },
  ],
}, {
  id: 'introductions', title: 'Looking back', tab: 'Folk', retired: true,
  start: cleanChoices({age:'hatchling', place:'hill', introductions:'first', button:'chair', weather:'dry'}),
  steps: [
    { title:'Hide controls. Walk up to Button and Mrs. Birdsong. Head tilt and a look over her glasses? Gold names below each, clear as you turn, then gone?', patch:{} },
    { title:'Walk away and back. Looks alone? Talk, walk and take a photo. No names in the picture?', patch:{} },
    { title:'Go close to the Angler. A gentle glance and one name? Watch his line. Does the frog carry on without a name?', place:'dock', patch:{frog:'still'} },
    { title:'Return to the dock, then reload this tab. Revisit hill and dock. Looks but no names?', patch:{} },
    { title:'Turn on Reduced Motion. Start Test looking back again in a fresh pretend garden. All three looks and names stay until you leave?', patch:{} },
  ],
}, {
  id: 'rug', title: 'Rug play', tab: 'Animals', retired: true,
  start: cleanChoices({ family:'bear', age:'hatchling', place:'cottage', rug:'ordinary' }),
  steps: [
    { title:'Sit on the rug. Tap slowly, then twice quickly. Your turn gives the rhythm to the bear. See the connection.', patch:{} },
    { title:'Sit again. Does the bunny sneak in another tap?', patch:{family:'bunny',rug:'cheat'} },
    { title:'Sit quietly with the fox. No game or chart link?', patch:{family:'fox',rug:'quiet'} },
    { title:'Tap with the axolotl. Interrupt the reply. Walk and check following.', patch:{family:'axolotl',rug:'interrupt'} },
    { title:'Sit again. Tap, then try Sleep. Check walking and Photo afterwards.', patch:{rug:'sleep'} },
  ],
}, {
  id: 'games', title: 'Garden games', tab: 'Animals', retired: true,
  start: cleanChoices({family:'bear',age:'hatchling',place:'dock',evening:'pause'}),
  steps: [
    { title:'Choose Hide and seek below. Look away, then back. Tap Found you.', patch:{} },
    { title:'Choose Tall step. Watch the bunny slide, then give a little push. Try again and wait.', patch:{family:'bunny'} },
    { title:'Choose Pebble. Roll it back to the fox. Try again and keep it.', patch:{family:'fox'} },
    { title:'Choose Copycat. Turn twice. Does the axolotl get it the second time?', patch:{family:'axolotl'} },
    { title:'Choose Somebody in the pond. Look for the matching tilt, jump and bow. Try walking away too.', patch:{family:'bear'} },
  ],
}, {
  id: 'faces', title: 'Garden faces', tab: 'Animals', retired: true, start: cleanChoices({ family: 'bear', age: 'hatchling', place: 'garden', evening: 'pause' }),
  steps: [
    { title: 'Tap the sleeping bear. Wait for his stretch. Tap him and choose Admire three times, letting each turn finish. Head down twice, then chin up. Do the words match?', patch: {} },
    { title: 'Tap the Moon Garden bench. Watch the bunny settle, then lean your way. Calm again? Stand up.', place: 'moongarden', patch: { family: 'bunny' } },
    { title: 'Sit there with the axolotl. Watch her eyes and cheeks change, then settle. Stand up and try Admire through her hops.', place: 'moongarden', patch: { family: 'axolotl' } },
  ],
}, {
  id: 'little-films', title: 'Little films', tab: 'You', retired: true, start: cleanChoices({age:'hatchling',place:'garden'}),
  steps: [
    { title: 'Photo → Adjust → Little film. Tap your little one first. Watch one gentle turn. Save and play the silent file. About six seconds?', patch:{}, play:true },
    { title: 'With garden sounds on, include sound. Save and play outside Safari. Check sound, length, file type and clean edges.', patch:{}, play:true },
    { title: 'Cancel a turn. Hide Safari during another. Return and record again. Close and walk.', patch:{}, play:true },
    { title: 'Inside, start near each side. Does the turn stay clear of the walls? Try Reduce Motion for a steady view.', place:'cottage', patch:{}, play:true },
  ],
}, {
  id: 'stills', title: 'Photographs', tab: 'You', retired: true, start: cleanChoices({age:'hatchling',place:'garden'}),
  steps: [
    { title: 'Photo → Adjust → Hold moment. Drag and pinch. Only the view moves. Release without a jump.', patch:{}, play:true },
    { title: 'Tap yourself with Focus off. Try Look here. Tap your little one, then Adjust → Look here. No greeting?', patch:{}, play:true },
    { title: 'Try Story, Square and Wide with stitches and mark. Check the edges, Save and close. Repeat with None.', patch:{}, play:true },
    { title: 'Cancel the timer once. Start again and walk into the picture. Done should restore play.', patch:{}, play:true },
    { title: 'In the orchard, focus on moving Juniper. Try Look here.', place:'orchard', patch:{}, play:true },
    { title: 'Inside, hold and turn to both limits. Check the tripod, then Done and walk.', place:'cottage', patch:{}, play:true },
  ],
}, {
  id: 'getting-dressed', title: 'Getting dressed', tab: 'You', retired: true, start: cleanChoices({ ...deep, dressing: 'new', age: 'egg' }),
  dress: [
    { title: 'Deep skin, Natural black, thick brows, Nose bridge. Does each one read, close and turned?', look: deep, near: 1 },
    { title: 'Now Fine tapered brows, Dense scatter and the outer cheek. Easy to tell from the last?', look: { ...deep, brow: 'tapered', freckles: 'dense', beautyMark: 'cheek' }, near: 1 },
    { title: 'No freckles and no mark. Then tap all eight skins. Does the tick always match you?', look: { ...deep, brow: 'arched', freckles: 'none', beautyMark: 'none' }, near: 1 },
    { title: 'The Afro and the hoodie. Does your hand pat your hair without sinking in?', look: { hair: 'afro', outfit: 'star-hoodie' }, near: 0 },
    { title: 'Two buns. The same pat, then try a new dye.', look: { hair: 'buns', haircolour: 'auburn' }, near: 0 },
    { title: 'Try on any clothes. A glance at the sleeve, and nothing if Reduce Motion is on.', look: { outfit: 'golden-pinafore' }, near: 0 },
    { title: 'Drag, pinch, Closer and Turn. Then change your name with the keyboard up.' },
    { title: 'Surprise me, fast, a few times. Then Undo. Tick and doll should agree.' },
    { title: 'Turn the phone. Try larger text, page zoom and VoiceOver. Anything cut off?' },
    { title: 'Reload the page. The same look, on the same page?' },
    { title: 'Compare → Make the next save fail, and change something. Does Save a copy reach Files?' },
    { title: 'Compare → Time the changes. Copy me the report.' },
    { title: 'I’m ready. The stars leave the window, then the egg. Compare → Start again also lets you press it straight away.' },
  ],
  older: [{ title: 'A garden from before this. Is the offer plain beside Return to garden? Try yes, then start again and just press Return to garden.' }],
  steps: [
    { title: 'Did the two stars come together as the egg, just once?', patch: {}, play: true },
    { title: 'Once it’s hatched: are you in the look you chose, face and all?', patch: {}, view: 'Body' },
    { title: 'Last, start Getting dressed again. Under Compare, choose Start again, an older garden.', patch: {} },
  ],
}] : [];
// Quiet controls and walking (D-197, build plan 2.22). Both builds: it's all in the ordinary page
FEATURES.push({
  id: 'quiet-controls', title: 'Quiet controls and walking', tab: 'More', controls: true, retired: true,
  start: cleanChoices({ family: 'fox', age: 'hatchling', place: 'doorstep', weather: 'dry', evening: 'pause', light: 'afternoon', clock: 'hold' }),
  steps: [
    { title: 'Is the garden calmer? The rest is in the Toolbox. The books and the door are still one tap.', patch: {}, place: 'doorstep', play: true },
    { title: 'Tap to walk. Listen for one soft tap each time, and look for the small stitched star.', patch: {}, place: 'doorstep', play: true },
    { title: 'The jetty takes you. The pond and the sky don’t.', patch: {}, place: 'dock', play: true },
    { title: 'Photo keeps you still. Sounds off and Reduce motion are kept too.', patch: {}, place: 'doorstep', play: true },
  ],
});
// Both Test room menus list only outstanding checklists; retained scenarios still support comparisons.
export const ACTIVE_FEATURES = FEATURES.filter(f => !f.retired);
/** Looks to put side by side while you're dressing, any time. */
export const COMPARE = typeof HOST === 'undefined' || HOST === 'web' ? [
  ['Nose bridge, on Deep', { ...deep }, 1], ['Dense scatter, on Deep', { ...deep, freckles: 'dense' }, 1], ['Thick brows, on Deep', { ...deep, freckles: 'none', beautyMark: 'none' }, 1], ['Fine tapered brows, on Deep', { ...deep, brow: 'tapered', freckles: 'none', beautyMark: 'none' }, 1],
  ['Nothing on the face', { freckles: 'none', beautyMark: 'none' }, 1], ['Under the eye', { beautyMark: 'underEye' }, 1], ['Outer cheek', { beautyMark: 'cheek' }, 1], ['Near mouth', { beautyMark: 'mouth' }, 1],
  ['Afro and hoodie', { hair: 'afro', outfit: 'star-hoodie' }, 0], ['Two buns and jumper', { hair: 'buns', outfit: 'default' }, 0], ['Long straight and cardigan', { hair: 'straight', outfit: 'embroidered-cardigan' }, 0],
] : [];
export const FOLK = {
  juniper: ['Juniper', 'orchard', 'juniperface'], gardener: ['Gardener', 'moongarden', 'gardenerface'],
  angler: ['Angler', 'dock'], frog: ['Pond frog', 'dock'], bird: ['Mrs. Birdsong', 'hill'], button: ['Button', 'hill'],
};
export const PLACES = { orchard: 'Orchard', moongarden: 'Moon Garden', dock: 'Dock', hill: 'Hill', nest: 'Nest', spruce: 'Spruce', doorstep: 'Doorstep', cottage: 'Cottage', garden: 'Garden' };
export const ANIMAL = ['family', 'age', ...LOOKS, ...(typeof HOST === 'undefined' || HOST === 'web' ? ['rug'] : [])];
export const NATURAL = Object.fromEntries(['hands', 'pose', ...(typeof HOST === 'undefined' || HOST === 'web' ? ['carry', 'affection', 'manner', 'door', 'tea'] : []), 'pebble', 'pause', 'mood', 'move', 'gardenerface', 'juniperface', ...Object.keys(FOLK)].map(k => [k, '']));
const live = new Set(['closeGame', ...ANIMAL, ...Object.keys(NATURAL), 'skin', 'hair', 'haircolour', 'outfit', 'brow', 'freckles', 'beautyMark', 'light', 'clock', 'weather', 'place', 'house', 'mailbox', 'cupboard', 'speaker', 'feeling', 'callAge']);
export function needsRestart(before, after) {
  if (!before) return true;
  const ordinary = c => ['hatchling', 'budling'].includes(c.age);
  return Object.keys(CHOICES).some(k => before[k] !== after[k] && (
    !live.has(k) || k === 'place' && !Object.hasOwn(PLACES, after.place) ||
    ANIMAL.includes(k) && !(ordinary(before) && ordinary(after)) ||
    (k === 'light' || k === 'clock') && before.age === 'waking' ||
    k === 'weather' && before.nest
  ));
}
export function optionsFor(c, key) {
  if (key === 'angler') return CHOICES.angler[1].filter(([v]) => !v || v === 'room' || (c.season === 'winter') === v.startsWith('lap'));      // no rod in winter, and no lap line out of it
  return CHOICES[key][1].filter(([value]) => key === 'move' ? !value || movesOf(c)?.includes(value)
    : key !== 'age' || ['hatchling', 'budling'].includes(value));
}
export function nextValue(c, key, dir) {
  const opts = optionsFor(c, key), index = opts.findIndex(([v]) => v === c[key]);
  return opts[(index + dir + opts.length) % opts.length][0];
}
