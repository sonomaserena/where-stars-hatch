# Where Stars Hatch · Game design

**Current design document, first edition, December 4, 2026.** This is the one source of truth for what Where Stars Hatch is and how it plays. It stands on its own: nothing here depends on reading the older Astral Bloom prototype or its blueprint. Characters' voices and lives are in the [Resident Character Bible](narrative/README.md). What's built, what's half built and what comes next is in the [build plan](build-plan.md). Money is in the [commercial sustainability principles](commercial-sustainability.md). Decisions and their reasons are in the [decision log](decisions.md).

## How to read this document

Every part carries one of four labels:

- **Approved direction.** The founder has approved this as part of the game. It can still be refined in production, but its heart stays.
- **Exploratory.** A promising idea to prototype and test. It may change shape or be dropped if testing says so.
- **Deferred.** Approved in spirit, held until the game it depends on exists.
- **Open technical decision.** Something the game needs that hasn't been settled yet, such as file formats or how a shared garden is hosted. The engine is settled: PlayCanvas ([D-011](decisions.md)).

Being written here is never permission to build something now. These labels say whether an idea is approved, not whether it exists. For that, and for the order everything is built in, see the [build plan](build-plan.md). **Anything new written here gets a row there in the same change,** in whichever phase it fits best (D-109).

---

## 1 · The game in one breath

**Approved direction.**

Where Stars Hatch is a cozy synastry game. Two birth charts meet, and from them hatches a small creature with its own personality, living in a round cottage furnished by the two charts. Around the cottage is a little planet you can walk all the way around, full of residents with lives of their own.

> Every connection creates a different little universe.

The game is a living keepsake of a connection. That connection can be romantic, a friendship, family, imagined or anything else that matters to the player. Solo play is complete. An optional invite lets the other person visit the same garden from their own phone.

**Two layers of identity.** Each garden has a *celestial identity* that comes from the two charts and never changes: the creature's traits, the furniture, the aspect-linked encounters, the motifs, the music. It also has a *lived identity* that grows from what the players choose: clothes, favourite discoveries, keepsakes on display, photographs, dedications, plantings and memories. Two identical chart pairs can grow visibly different histories. Two different chart pairs should play differently in ways a player can notice.

**Four pillars.** *Celestial Folkcraft*, the handcrafted look and feel. *The Living Little Universe*, a world that goes on without you. *Personal Astrology*, accurate charts that really shape play. *Quiet Companionship*, growth, affection and an emotionally safe shared life.

**Priorities.** When things compete: emotional attachment first, compelling gameplay second, artistic quality third.

## 2 · Design principles

**Approved direction.**

- **The creature welcomes you back after any absence.** Nothing wilts, nothing scolds, nothing counts days in a row. It was busy while you were away, and finding out what it got up to is the pull.
- **Hard aspects give quirks, never penalties.** There are no relationship scores, compatibility verdicts, predictions, guilt or streaks.
- **Low stimulation.** No constant markers, alert overload, dialogue spam or demanded attention. Quiet places stay quiet.
- **Everything works silently.** Sound and voices add warmth, but every clue and conversation is readable with the sound off.
- **Deepen before adding.** A new idea earns its place when it clearly improves emotional depth, gameplay depth or ease of use, and does it by reusing what the game already has. Big new systems wait for a deliberate decision.
- **Affection is a pleasure, never upkeep.** No hunger, hygiene or happiness meters, and nothing that drops while the player is away.
- **Privacy by default.** Birth data stays on the player's device unless they knowingly share it. Sharing is always optional and always previewed.
- **Original work only.** Other games, films and books are touchstones for principles, never sources of designs, art or systems.

## 3 · The little planet

**Approved direction. The round planet is a fixed part of the game's identity** (founder decision, December 4, 2026).

The world is a small spherical planet you can walk all the way around. Walking over its curve is the game's signature: home sinks behind the horizon, something new rises ahead, and keep going long enough and the cottage comes back into view from the other side. Every candidate engine is judged partly on how well it delivers this.

The planet's size, movement, camera, layout and technical construction are open to design and research, as long as that experience survives. What has to be true:

- **The whole planet feels designed.** Ground cover, trees and features carry on through both hemispheres, including the far side and the stretches between destinations, at varying density. Someone who wanders off the path should still feel that someone designed the ground ahead.
- **Places are out of sight of each other.** Each destination sits beyond the horizon of the last, revealed by a lure as you approach: a lantern, a silhouette, a line of trees.
- **There is quiet walking space** between destinations, and clearings with nothing to do.

**Walking pace: approved direction (founder, December 4, 2026).** Moving around the planet should feel brisk and light, like the earlier Astral Bloom prototype the founder prefers. There, the character covered about two body heights a second and a lap of the planet took about 22 seconds. A slow amble that makes the planet feel big and tiring is wrong for this game. The planet's size and the exact speed remain design decisions, but they are judged against that feel. The character needs a jog or skipping run made for that pace, not a sped-up walk.

**Longer walks (founder, December 25, 2026).** Enjoying the walk is part of the cozy, so the planet is a little over twice as wide as it first was, and its paths bend. The pace stays brisk ([D-127](decisions.md#d-127--a-bigger-planet-with-walks-worth-taking), [D-129](decisions.md#d-129--a-planet-with-room-for-every-place)).

**Finding your way.** Getting a little lost is allowed. Signposts carved with pictures stand where the paths part, and knitted ribbons between them tell you the path carries on ([D-130](decisions.md#d-130--signposts-and-ribbons-on-the-paths)).

### The backbone loop

The first four places form a loop: **cottage, fishing dock, stargazing hill, orchard, and home again.** The dock lantern appears as the player nears the pond. The telescope's silhouette draws them uphill. The orchard's rows make a recognisable way back.

Each place has its own composition. The cottage has flowering trees, curved stone paths, painted shutters, climbing vines, a lantern, a doormat, pots and the pair's star emblem on the door. Its window glows warm, and sometimes a small silhouette shows inside, especially in rain or winter. The dock has reeds, lilies, weathered timber and reflected sky. The hill has open grass, wildflowers, the telescope against the sky and the Nest tucked low behind the chairs (D-101). The orchard is cultivated abundance: four apple trees in two rows with wide, low crowns and stemmed apples, a woven basket, a modest bench, a few short fence pieces, clover, and a reserved spot for a music box. Between them are woodland, moss, mushroom clusters and clearings.

Working names for the plants: cloudblossom trees (billowing pink and cream), lantern willows (drooping lavender by water), orchard apples, taller woodland trees, moonleaf shrubs with pale undersides, and the Mitten Spruce, the one evergreen: a few young ones, and a single old one with a nightcap and a hollow the little one naps in (D-121). Ferns, clover, fungi, small flower colonies and mossy stones sit in composed clusters. **Required (D-029):** [The Living Rhythm](living-rhythm.md) expands the botanical library to twelve named flowers, six fungi, distinct woodland and aquatic plants, layered habitat compositions and the Mushroom Hollow fairy ring. Preserve the named cake ingredients, seasonal changes and clear walking routes.

### The first evening at the dock

This scene is the first thing to make playable, because it holds the whole game in miniature. The player crests a rise and a little light on the dock draws them to the water. The Angler is fishing and untangling their line. Tap them at dusk and they pause: *"Hear that? Little fellow under the dock. It always starts before I've packed up."* The player can go and find the frog and make a field-journal discovery. The Angler shifts along the bench to make room for the hatchling. The test question is simple: would you walk back tomorrow to see what the Angler is doing?

### More places

**Approved direction; placement open.** As the community grows, new destinations join the loop. Working names: **Moon Garden** (beside the cottage), **Lanternwood** (moths and luminous plants), **Bramble's Workshop**, **Little Bakery**, **Whispering Grove**, **Mushroom Hollow**, **Far Meadow** (clouds, butterflies, picnics), **the Wandering Path** (chance meetings) and **Moonmirror Clearing** (night-time contemplation). The planet is now sized to hold them all, and each has a clearing waiting for it, except the Moon Garden, which stands beside the cottage ([D-144](decisions.md#d-144--the-moon-garden-goes-in-the-game)), and the Wandering Path, which is a path ([D-129](decisions.md#d-129--a-planet-with-room-for-every-place)). A clearing can still move when its place is built.

Settled rulings for these places:

- Three new buildings: the workshop, the bakery and the Nest. The workshop and the bakery are open-fronted, so residents can be seen working inside shallow alcoves, and neither can be entered. The cottage is the only interior in the game.
- **The Nest** (D-101) is Mrs. Birdsong's house on the hill, small and round, tucked low behind the chairs so the telescope keeps its sky. The slippers stand on its doorstep. When it rains she reads inside with the window lit, and she's out again by dusk. Some evenings she asks you in: your character goes through the door, it closes, and you stay outside with the lit window, the kettle and the muffled talk until they come out again. No room is ever shown. [What it must never give away](decisions.md#d-101--the-nest-and-where-the-angler-goes). It's woven, wound and tucked into the bank like something a bird could have built, with nothing on it shaped like a bird. Her boots are on the step when she's in ([D-105](decisions.md#d-105--what-the-nest-looks-like-and-your-yarn-in-its-roof)).
- No other resident has a house. Nettle's place is a gate, a hedge, a garden and one glimpsed wall with a window box.
- The Moon Garden is a round bed of twelve plots that echoes the round cottage. It carries no zodiac glyphs, and the plots are visual only, with no planting limit.
- Moonmirror Clearing's "mirror" is a ring of pale, moon-catching stones, not new water.
- The whispering tree has no face. It leans sideways toward the light.
- The tiny tree door never glows and shows no sign of anyone living there. It stays a mystery.
- Rain shelter comes from tree canopies and the two porches.

## 4 · The hatchling

**Approved direction.**

**The heart of the game (founder, December 8, 2026).** The hatchlings are what players will love most and what will draw them to the game, so they get the most care of anything in it. Each one is the pair's own creature, inherited from both charts the way a child inherits from two parents: the family, colours, markings, tail, quirks and favourite spot all come from the synastry, so no two pairs' hatchlings look or behave alike, and every trait can be traced back to the real contact that made it (**See the connection**). The sections below set out that inheritance.

### Families

Each hatchling belongs to one of four families, linked to the elements:

| Family | Element | Coat | How it moves |
| --- | --- | --- | --- |
| Fox | Fire | Warm apricot, cream belly, white tail tip | Curious head tilts, pounces, a sweeping tail |
| Bear | Earth | Honey tan, cream snout and belly, round ears | Broad soft paws, deliberate steps, big stretches |
| Bunny | Air | Pearl white, pink blush and inner ears, puff tail | A compact shape, ear twitches, gentle hops |
| Axolotl | Water | Soft rose, three hot-pink frills a side, tapered tail | An aquatic body, expressive frills, wiggles, splashes |

The hatchling-phase creatures developed in the earlier Astral Bloom prototype are founder-favoured for these families (founder, December 4, 2026). On December 8, 2026 the founder asked for the creatures themselves to come into this game, not only as references ([D-016](decisions.md)).

These movements are family tendencies. They never replace the creature's own chart-linked habits.

### What the charts change

The family comes from the pair together: the element strongest across both charts combined picks fox, bear, bunny or axolotl. The coat takes one colour from each person, from each one's own strongest element, felted together. The Moon sets its markings (a crescent patch, freckle spots, a forehead mark, a belly star and so on). Mars sets its tail (short, curled, a long sweep). Its quirks come from the pair's hard aspects. Its favourite spot comes from their strongest contact. Each player's Venus element shapes the inner-ear ornament or axolotl frill ornament on their respective side: fire has tapered teardrops, earth rounded botanical shapes, air soft scallops, and water flowing wave shapes. The ornament is visible at hatching, develops at Budling and is echoed at the Bloom wing edges; it uses the inherited palette without changing the family's anatomy. The family, coat colours, Moon markings, Mars tail, Venus ornaments and strongest-contact wing pattern are a persistent, versioned celestial genetic profile established at creation; growth develops these traits without rerolling them. The same saved profile reproduces the appearance on another device. Unknown placements use clearly labelled symbolic alternatives under section 6. These rules started from the Astral Bloom prototype's chart engine ([D-016](decisions.md)); the tables in play for coat, markings and tail are recorded in [D-025](decisions.md).

### Expressions

The original eight states (curious, delighted, sleepy, surprised, content, affectionate, determined and mischievous) and family-specific sleepy stretch remain. D-022 expands the mandatory expression library for every family and growth phase, player and residents; see [visual specification, expressions](visual-spec.md#3-facial-and-embodied-expression) for the full canonical set, anatomical cues and accessibility. Express emotion through eyes, posture, ears/frills, breathing and timing; preserve the welcome-back stretch.

### Reasons to show off

**Approved direction: Serena asked for this section on December 22, 2026.** The moments in it are a first draft by Claude, to try in play and change. She hasn't approved them one by one. All four Hatchlings now have faces for ordinary moments. The bunny, axolotl and corrected admiration captions were phone-approved by Serena on December 30, 2026 (build plan 2.6). The first five garden games (2.10) were also phone-approved that day. The rest follows the [build plan](build-plan.md#phase-2--the-first-friends).

A Hatchling can now wink, pout, blush behind a paw and burst with delight. Most of that never happens on an ordinary evening, because nothing in the garden asks for it. This section gives every face a reason. Something happens, the little one reacts, and there is usually something you can do back.

**What keeps it gentle**

- **You can see why.** A face always answers something in the garden: an apple, a noise, you. It never makes faces at nothing.
- **It's never your fault.** Pouting and confusion belong to small comic troubles, like an apple that rolls away. They pass in a few seconds. It never sulks because you were gone.
- **One small thing at a time,** a few seconds long, with quiet in between. Nothing calls you over, keeps count or gives a prize. Walk past, and it finishes its game and catches you up.
- **Each family does it its own way.** The same puddle gets four different answers.
- **Everything still reads with the sound off and with reduced motion.** The faces stay, a line says what it did, and the leaping about is left out.

**First, faces for what already happens.** The garden is full of moments the little one meets with the same calm look.

| What happens | How it takes it |
| --- | --- |
| You wake it on the doormat | Sleepy, a long stretch and a yawn, then happy to see you |
| A light comes on, or a windfall lies on the path | Curious, head to one side |
| The frog plops into the water | Surprised |
| It gets its apple | Happy, and content after the last bite |
| You sit down beside it | Content, then affectionate, leaning your way |
| You admire it | Bashful at first. Once it's used to you, proud |
| You catch it at one of its habits | Its own face for each: mischievous before a pounce, determined when it digs, proud when it shows off, delighted in the zoomies |
| The Angler's line comes up empty | A small pout on the Angler's behalf |

**Then, little things to do together.**

- **Hide and seek.** It slips behind a tree and holds very still, with its frills or ears sticking out on both sides. Look the wrong way first and it can't bear it, and peeps. Find it and it springs out, delighted.
- **The step that's too tall.** It decides to climb something it can't: a root, the edge of the jetty, the cottage step. It frowns at it, wriggles, tries, slides back down and looks at its own feet. You can wait, or crouch and give it a push. At the top it is enormously proud.
- **The pebble.** It rolls one to you with its nose and looks up. Roll it back and you have a game. Keep it, and it goes shy behind a paw. (Carrying things in its mouth still waits for the Budling.)
- **Copycat.** You wave, sit or turn round, and it copies you, slightly wrong. It checks your face. Do it again and it gets it.
- **Somebody in the pond.** It finds its own reflection, tilts its head, and the other one does too. It jumps. Then it says hello.
- **Something on its nose.** A butterfly by day or a moth by lantern light settles there. It goes very still and tries to look at it with both eyes. If you're still too, it stays longer. Then comes the sneeze.
- **Puddles, after rain.** The axolotl jumps in with both feet and splashes, as she does on her sheet. The fox pounces on its own reflection. The bunny clears it in one leap and looks back to see whether you saw. The bear sits down in it.
- **One for each season.** Drifting petals to snap at in spring, dandelion seeds to chase in summer, a leaf pile with only a tail showing in autumn, and a first careful paw in the snow.
- **Music.** When someone plays, or the frog gets going at dusk, it sits down and rocks from side to side until it's over.

**As it grows,** the same games grow with it. A Budling carries the pebble over, tries to flutter over the puddle and doesn't quite make it. A Bloom plays hide and seek from up in the tree.

**Playing on the rug: approved direction (Serena, December 23, 2026, [D-102](decisions.md#d-102--they-games-from-your-charts-and-people-who-look-back)).** For an evening when you'd rather play than do anything useful. You sit down on the rug with the little one, in the same close view as Look Closer, and it picks the game. What it picks comes from where your two charts really touch, so two gardens play differently, and **See the connection** shows why.

- **Mercury: copycat.** You tap a rhythm and it taps it back, wrong on purpose.
- **Mars: tug-of-war** with a strand of yarn.
- **Venus: presents.** It brings you things from around the garden, one at a time, and watches your face.
- **A difficult aspect** is the game where it cheats.

There's no score and nothing to finish. It ends when somebody falls asleep. It never asks you over, and you can get up whenever you like. Everything under "What keeps it gentle" applies here too. The copycat out in the garden stays as well: there it copies how you move, and here it copies a rhythm.

**First game is built and accepted** (2.11, December 30, 2026): the hosted Mercury pilot uses the strongest confirmed Mercury contact, and quietly sits together if none is present. See the connection highlights the actual aspect. This is the pilot rule, not the final cross-planet selection policy. [Phone acceptance](../game/HANDOFF.md#211--playing-on-the-rug).

Still to settle: which contact wins when a pair has several, in a way that holds up for someone who reads charts; what a pair plays if none of these three planets touch; and games for the Moon and the rest.

**When it gets built.** Faces for what already happens come first, then the games that need nothing new in the garden, then the rug, starting with one game: Phase 2 of the [build plan](build-plan.md#phase-2--the-first-friends), steps 2.6, 2.10 and 2.11. The season games, the nose, the puddles and the music wait for the seasons, animals, rain and musicians they need, in Phase 4 (4.12). Each one goes in the Test room as it's built.

### The egg and the hatching

Two stars, one in each person's colour, fall from the real sky over the garden by the cottage door. They spiral around each other, trails braiding, and land as one egg with a soft flash and a little bounce. The egg is felt and stitching, with the two colours braided or spiralled together and pale speckles. Its look never reveals which family is inside.

In the game now, the player warms it three times. First a faint inner glow and a wobble, then a stitched crack, then light leaking through the seams. On the third warming the felt shell opens like petals in soft light, and the hatchling is there. At that moment a constellation spells out its name.

**The opening of the game (founder, December 8, 2026).** On a first play, once the two births are entered and you've [got dressed](#getting-dressed) ([D-163](decisions.md#d-163--getting-dressed-before-the-egg)), the hatching is the first thing that happens: it is how every garden begins. The Astral Bloom prototype's version is one of the best things to carry forward: the two stars falling from the real sky, the felt egg with eight plush bands in the two star colours, the three warmings and the eight petals folding open into a lotus, which the founder approved and accepted on iPhone on November 28, 2026 ([D-016](decisions.md)). It starts from there and becomes [the egg that answers](#the-egg-answers).

### The egg answers

**Approved direction ([D-155](decisions.md#d-155--the-egg-answers-and-apps-when-its-ready), Serena, December 27, 2026).** The next version of the hatching. The egg does something back.

- **The fall.** The pair's strongest contact shapes how the two stars come down. For a conjunction they fall side by side. For a square one dashes ahead, stops, and waits for the other.
- **First, you hold it.** The hands are your own, in the skin you chose while [getting dressed](#getting-dressed). It goes very still, as if caught at something, then leans into your palm.
- **Second, you listen.** Two small heartbeats, out of step, one glowing in each star's colour. Then they fall into time. The glow carries it with the sound off.
- **Third, you let go.** You take your hands away and the egg shuffles after them. That's when it hatches. A sketch: *"You take your hands away. The egg would rather you didn't."*
- **The held petal.** Seven petals open. The eighth stays shut, because somebody is holding it from the inside. You lift the edge and there are two enormous eyes. It won't give the petal back, and comes out dragging it. This is the first piece of [the petal quilt](#the-petal-quilt), and nobody says so.
- **The first step goes wrong.** The fox is startled by his own tail. The bear sits down and considers the matter closed. The bunny hops straight past you. The axolotl slides out like wet soap. Then it comes back and sits on your foot, and the stars shuffle into its name, one of them running late.
- **It was already itself.** How the egg answers your hands comes from the same strongest contact: one knocks back twice, another leans to one hand and then the other. It hints at a temperament, never at the family. Much later a Bond Book page can say *"It did this in the egg, too."*, and **See the connection** opens the contact. With no certain contact it uses the garden's symbolic one, labelled as such on the page.
- **Always gentle.** No waits, score or way to do it wrong. Every hold has a tap version, and there's a reduced-motion version. No decorating the egg, and no shaking the phone. It's free, always, and nothing is offered for sale until well after the name.

### "Why did my hatchling do that?"

After a behaviour that comes from the charts, tapping the hatchling can bring up one warm line, such as *"There's that Mars streak again."* **See the connection** opens the actual aspect behind it in Our Chart. The explanation always uses the same information that caused the behaviour. Ordinary idle actions get ordinary responses. It should delight a first-time astrology player and stand up to someone who reads charts.

### Walking together

**Approved direction (Serena, December 30, 2026, [D-180](decisions.md#d-180--walking-together)).** The little one is walking with you, not tied to your heels. You should be able to turn and watch it, take a picture together, or stand quietly while it finds something that interests it.

- **Walk beside you.** Give it more room than the present close following offset. Prefer a comfortable place off to one side and a little behind, with space scaled to the family and life stage. Keep a stable side and a soft range rather than an exact point it has to chase. When you turn in place or orbit the camera it stays where it is, or turns to look at you; it does not keep running behind you. A narrow path can bring it nearer temporarily; as space opens it finds its own room again. Avoid stepping through the doll, scenery, pond edges or unsafe ground.
- **A little while of its own.** After a few seconds of ordinary outdoor stillness, it may choose a nearby reachable spot, explore briefly and return or rest. It might sniff a flower or mushroom, inspect a pebble, chase something small when that wildlife really exists, flop into the grass or settle down beside you. Vary the pauses and allow it simply to be still. Keep the excursions comfortably nearby and within sight where possible; no need to follow it or manage it.
- **It is itself.** Let the existing chart-derived personality, quirks, favourite places and current situation guide its choices; the family and growth stage guide the movement. A lively little one might make a small dash, a curious one investigate and a quiet one settle. Reuse the existing hops, expressions, gaze, lie-down and other supported motions first. Add rolling or other elaborate movements only where the rig can perform them cleanly; no forced deformation of accepted meshes. A future Bloom may use its wings within the same companionship rules. No new invented chart contact, progression requirement, reward, guilt or Bond Book discovery for ordinary wandering.
- **Along again.** When you set off, it finishes or gently interrupts what it is doing and catches up. It never needs a recall command, and is never lost behind you. Use a stable rejoin range and existing spherical walking, ground and collision checks to avoid constant turns, visible snapping and unsafe paths. Special encounters, growth, carrying, sleep, authored garden and rug games, and indoor navigation take precedence; do not replace them with random wandering.
- **A photograph without wrestling.** Keep the existing everyday camera, focus, Look Closer, Look here, Hold moment and timer behaviours. Ambient wandering makes candid pictures possible; an explicit pose, held moment or scripted shot takes precedence and resumes naturally afterwards. Never let a change of camera angle send it scurrying round the doll, and do not invent another camera mode or automatically move a held shot.

**Build sequence: 2.20, after 2.12.** First tune visible follow spacing and still-turn behaviour, then bounded idle exploration and rejoining using supported behaviours. Choose distances and idle timings in the actual garden at phone scale, not a fixed number in this spec. Test all four families at Hatchling and finished Budling sizes: walking, jogging, stopping, turning on the spot, camera orbit, tight routes and doorways, pond and other obstacles, photo focus/hold/timer, resumed movement, existing authored encounters and reduced motion. Keep the single-page size cap and mobile frame-time budget; prefer a lightweight extension of the existing companion controller, not a second world simulation or new required models. Preserve existing saves and stage. More wildlife- and season-specific encounters belong to 4.6 and 4.12, not prerequisites to this pass. The current Budling build remains separately scoped.

**Steering reference (D-190).** When 2.20 is assigned, consult the [Yuka snapshot](https://github.com/sonomaserena/a-common-place/tree/main/extracted/yuka) (ACP `res-b7797dcfeb83ca7fb23c`): its arrival behaviour slows as it approaches a comfortable range, wander uses an evolving target rather than a jolt in a random direction every frame, and separation discourages crowding. Adapt concepts only to existing spherical tangent walking, collision checks, deterministic personality state and a bounded reachable radius; avoid flat XZ math, hard snap or frame-rate-dependent jitter. No Yuka runtime dependency, new navmesh or second simulation. Test behavior and phone performance with the existing 2.20 gates.

### Affection

Petting (each family reacts its own way), brushing, and sitting together, which outdoors becomes lying in the grass watching clouds. Tucking in and reading belong to the bedtime ritual. A creature that would rather chase a butterfly than be brushed is showing personality. Baths, tea and toys can come later.

Optional pronouns for the creature, and free, reversible renaming, are part of its page (see 11). In a shared garden there is a clear way to agree on a name.

### Carrying them

**Approved direction (D-122, Serena, December 24, 2026).** You can pick a hatchling up whenever you like and carry it about.

- **Each kind feels different in your arms.** The bear is a sandbag hugged to your chest. The fox drapes himself round your neck like a scarf. The bunny rides with her chin on your shoulder, watching where you've been. The axolotl is carried in both hands, like wet soap.
- **Carry home.** Walk gently for long enough and it gets heavy and its eyes close. Then "Carry home" appears. Tap it, and you walk the whole way back and tuck it in.
- **The day it's too big.** You go to lift your new Budling, and only the front half leaves the ground.

### At home without you

**Approved direction (D-122, Serena, December 24, 2026).** Crossing the doorstep is the rule. Inside, the little one is off duty and roams as it likes: asleep, playing, or busy with something of its own.

- **It stays** if you carried it in, or told it to go home, go to bed or stay inside. Otherwise it trots out after you.
- **While you're out,** its small shape shows in the lit window. That's the light you can see from [far away](#the-planet-from-far-away).
- **When you come back,** something has moved: a cushion dragged to the hearth, or one sock missing. It's never sad that you went, and sometimes it's too asleep to notice you're back.
- **Sleep comes from the two Moons,** and the game never says so. One person's Moon shapes the nights, the other's the naps. Fire fights it, then drops mid-pounce. Earth keeps the same spot at the same hour. Air takes six short naps in six places. Water only settles near somebody.
- **It learns your hours.** It usually sleeps at night. But if you always come late, after a week or so it naps earlier and waits up for you.

## 5 · Growing up

**Approved direction. Every growth stage is free.**

The creature's life runs **egg, hatchling, budling, bloom**. First it grows, then it blooms into a small winged fairy version of its own family. Every stage is earned through play. Growth is never paid for, never made to wait and never lost, and the creature never shrinks back. The growing sleep under [the petal quilt](#the-petal-quilt) takes real time only for a player who chooses to sit up with it. There are no growth currencies, XP, daily streaks or mandatory real-world waiting periods. Missed visits never undo progress. The stage names follow a flower's life.

### Growing at their own pace

**Founder-approved direction ([D-202](decisions.md#d-202--a-life-not-a-race), January 1, 2027).** The little one is a companion, not a creature to finish evolving. For ordinary casual play, aim for roughly a month as a Hatchling and another two months as a Budling. These are provisional playtest targets, not fixed ages, minimum elapsed days, daily attendance requirements or a promise that every player blooms on the same date. Each stage should have a rewarding life of its own.

- **Hatchling:** Keep the personal quirk pages, but develop a broader set of meaningful, saved discoveries: its temperament, favourite places, shared routines, small acts of care and actual celestial connections. The current three-quirk milestone is a playable prototype, not sufficient progression for the finished game.
- **Budling:** Let the new abilities open deeper shared adventures, discoveries and memories; the existing recipe, ingredients, baking and Bloom Day remain the culminating ritual, not five quickly collected tokens that take the place of adolescence.
- **Use the world already planned.** Draw from [Little Moments of Discovery](#little-moments-of-discovery), the [Garden Orrery](#the-garden-orrery), [curiosity in the world](#curiosity-in-the-world), residents' activities, and companion play. Map a small varied set of meaningful encounters to each age and space their narrative availability as discoveries build on one another. Reuse the Bond Book and existing memories rather than introducing XP, a visible grind counter or another journal. Optional rare, seasonal, weather-, chart- or time-dependent discoveries must have reliable equivalents if used for readiness; never require completing every collection, meeting every resident or waiting for a particular sky.
- **Ready when you are.** Meeting the relevant discoveries makes growing possible, not automatic. Give an understandable, gentle invitation and an intentional choice to begin each existing growth ritual. A player may continue living with the same age indefinitely without penalty or losing progress; ordinary bedtime never ages a creature without that choice. Preserve solo and asynchronous shared-garden access, saved readiness, the petal-quilt experience, Bloom Day candles, reduced motion and labelled symbolic alternatives. No mandatory real-time waiting, paid shortcuts, streaks, repeated chores or random scarcity.

- **A little chapter for each age.** After hatching and each transformation, add a brief illustrated chapter to the existing Bond Book about what has changed and what the companion can do now. Offer it once as a dismissible invitation when the reveal has finished; keep it easy to find from the Bond Book and the companion's Look Closer page. For a Budling, describe the new carrying, play and exploration abilities supported by its family; explain plainly that the two closed wing buds can flutter but cannot fly (D-201). Only the Bloom chapter introduces flight/drifting and the new discoveries it makes possible. Use actual implemented, stage- and family-appropriate abilities, gently demonstrated when first relevant in play; do not promise unsupported movement or reveal future transformations. Existing gardens get the appropriate current-age page without replaying the ceremony. No mandatory tutorial, redundant book, new permanent control or progression gate. Check that the guidance is readable, repeatable and accurate for all four families, with reduced motion, sound off and accessible text.

**Qualification:** Plan the revised discovery/readiness routes before building Phase 5 transformation content; coordinate with the existing Phase 3, 4 and 6 encounters rather than duplicating them. Balance through representative ordinary short sessions across different schedules, including an eager visitor and one who misses days. Test saved progress, defer-and-resume, interrupted sleep/party, missing charts and all four families; use the founder Test room to exercise both transitions without artificial waits. Recheck pacing once the wider discovery content is available, before outside playtesting (8.9). Keep already accepted stages and saves; a garden already at an age stays there, and prior discoveries and earned readiness are respected. No new progression rules enter the runtime until this pass is assigned, built and accepted.

### Growth silhouettes and proportions

**Artistic evolution standard (founder direction, December 8, 2026).** Companion growth is fantastical animal evolution, with the ambition of a distinct creature-design evolution at each stage (Pokémon is a reference for the degree of transformation, not for its art style or designs). Human characters may age gradually; these companions should undergo substantial, immediately perceptible changes in anatomy and silhouette while remaining recognizably related, permanently adorable and faithful to Celestial Folkcraft. Hatchling expresses innocence, Budling individuality and emerging magic, and Bloom wonder and a fully realized celestial form. Both growth transitions should feel rewarding in their own right.

For every new companion concept, evaluate the complete lineage before approving the sheet: (1) are all three stages recognizable from silhouette alone? (2) would the new stage still look evolved with its wings, crown and accessories removed? (3) is the transformation ambitious enough to reward anticipation? (4) are family identity, facial recognition, inherited celestial traits and cuteness preserved? Develop the underlying body, posture, limb proportions, coat/frill structure and family-specific anatomy; wings and ornaments support the transformation. Numerical growth proportions below are starting modeling targets, not ceilings on artistic development; family-specific adjustments may be proposed when needed for a compelling silhouette and verified against mobile readability, rigging and continuity. Preserve all approved genetic mappings, progression milestones and gameplay rules.

**Accepted artistic references:** the founder accepted the bunny line (CH-28 Budling and CH-29 Bloom) and the bear line (CH-30 Budling and the revised CH-31 Clover Guardian Bloom) in the December 8 concept-art discussion. Retain those designs without reopening their stages for this direction. The revised bear Bloom illustrates the standard through a deeper torso, fuller shoulders, integrated cheek/neck ruff and more developed paws alongside its leaf wings and clover crown. Apply the standard to remaining fox and axolotl concepts and any future companion families. These acceptances concern visual concept direction, not production mesh validation; the new sheets were reviewed in conversation and their image files are not added by this documentation change.

**Founder-approved direction, December 8, 2026; initial modeling targets, subject to mobile-camera and concept-art validation.** Relative body heights are 100% (Hatchling), 125% (Budling) and 150% (Bloom); head heights are 50%, 45% and 42% of those respective body heights, excluding ears, wings, crowns and other appendages. Adapt the proportions to the axolotl's aquatic anatomy. Hatchlings are compact and plump with very full cheeks and tiny limbs; Budlings are rounded juveniles with developed limbs; Blooms are slightly elongated and graceful but retain rounded bellies, large eyes, soft cheeks and short limbs. Preserve the shared face language and juvenile plush-like charm; avoid realistic adult anatomy. Preserve inherited markings and tail type across all stages.

Fox Budlings have fuller tails, developed ears and small chest ruffs; Blooms add soft cheek tufts and a fuller chest ruff. Bear Budlings have rounded ears, larger paws and plump bellies; Blooms add a deeper, longer torso, broader soft shoulders, integrated cheek and neck ruff and substantial mitten-like paws, remaining the roundest family. The ruff is coat anatomy, not a decorative collar. The two leaf wings emerge naturally beneath the shoulders; the small clover crown leaves the inherited forehead marking visible when present. Bunny Budlings have floppy ears and pom-pom tails; Blooms have flowing ears and cloudlike cheek fluff. Axolotl growth follows the dedicated aquatic evolution direction below. All tail development respects the inherited Mars tail type.

#### Axolotl aquatic evolution

**Founder-approved artistic direction, December 8, 2026.** Give the Water family equal emotional and visual appeal through its own aquatic anatomy: a celestial water-dragon lineage with water-lily, flowing silk and pearl influences, retaining the broad smiling axolotl face, four soft limbs and three external gill branches on each side. Working artistic titles are Little Droplet (Hatchling), Pond Blossom (Budling) and Moonveil Dragon (Bloom), not species names or player-facing titles yet. Preserve the existing Hatchling design. Use velvety short-pile plush and subtle satin/pearlescent textile finishes, soft rose family coloration and a pale pearl-pink underside; avoid wet, rubbery, scaly, sharp or intimidating features. Family shading is distinct from inherited Moon markings.

- **Budling — Pond Blossom.** A full rounded teardrop torso, more developed webbed mitten-like paws with rounded toes, fuller cheeks and a broad scalloped tail fin that preserves its inherited Mars tail shape. Each of the three gill branches on each side develops into a soft layered feathery flower-petal frill, framing the face; the gills fan, fold, curl and tremble with expression. Two compact folded pearlescent water-lily wing buds grow on the upper back, in the inherited colours. The change in body mass, limbs, gill silhouette and tail fin must read without the buds.
- **Bloom — Moonveil Dragon.** A distinct longer, deeper and gently curved plush body with a pronounced soft chest and belly, fuller haunches and four substantial rounded webbed paws. Keep the broad low-set smiling face, large dark oval eyes and soft cheeks; no long reptilian snout, horns, claws or scales. Six gill branches develop into an extravagant layered halo of flowing translucent petal/silk frills, still clearly rooted at the sides of the head. The paired upper-back buds unfold into two broad, rounded flowing fin-wings with layered pearl-organza membranes, subtle scalloping, embroidered radial threads and a distinct left/right inherited colour and aspect pattern. Gill veils and back wings are separate but visually related structures, keeping the established wing-bud progression. The tail develops a graceful broad silk-like scalloped fin while preserving the inherited short, curled or sweeping tail type. A low soft dorsal fin may continue into the tail, with rounded edges; it is integrated anatomy, not an accessory. A pearl-like sheen and restrained rim highlights give a luminous aquatic appearance without requiring particles or emissive effects. Preserve a substantial cuddly silhouette even when the wings are folded or hidden.

Use nose-to-rump axial body length (excluding gills, wings and tail), rather than standing height, for the axolotl's initial artistic growth targets: 100% Hatchling, approximately 135% Budling, approximately 165% Bloom. These family-specific targets are provisional for modeling, with absolute head size growing and relative head dominance decreasing; validate against concept art, mobile readability and rigging. The inherited tail remains independently variable. Every stage must pass D-028's accessory-free silhouette and family continuity tests. Preserve both Venus frill ornaments, Moon markings, colour sides and synastry geometry as the fins develop. Distinguish the soft gill and tail movement from flight: Budlings wiggle, cradle their tails and paddle their paws; Blooms drift, bank and turn gently as gill veils and fin-wings ripple, and can curl into a floating or resting crescent. Adapt all movement to gameplay and reduced-motion settings without adding new progression gates or water-only requirements.

### The doorframe

From the first visit, a pencil mark on the cottage doorframe shows the hatchling's height, beside the Certificate of Hatching. Above it, two faint dotted lines show how tall it will get, and at the top a soft shadow of its future shape, with its family's ears and tail and, unmistakably, wings. The silhouettes are there to make players curious, and play is all it takes to reach them. Each stage adds a dated pencil mark and a saved portrait in the Bond Book, so the player can revisit earlier appearances after growth. An unknown date is left off rather than guessed.

### The petal quilt

**Approved direction ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one), Serena, December 27, 2026).** What there is to look at while it grows. The egg's eight felt petals, in your two star colours, have been kept and sewn into a quilt. The first is the one it [wouldn't let go of](#the-egg-answers). Nobody says who kept the other seven, or who did the sewing.

- **The growing sleep.** The little one drags the quilt over its head and the petals fold shut into a round, breathing bundle, with one foot sticking out. You can smooth the quilt or sit up beside it. Later on, the foot is bigger. It's never gone, only asleep where you can see it.
- **You never have to wait.** Go to bed and it's morning, every time. Sitting up is a choice, nothing hurries it along, and going to bed misses nothing that matters. It doesn't wake without you.
- **If you do sit up,** Hatchling to Budling takes about two real hours. Budling to Bloom takes about eight, on the eve of [the party](#the-party), once the cake is baked and while the neighbours hang lanterns. Both are starting guesses, to settle by playing. The hatching itself has no sleep.
- **The two Moons shift it,** by up to a fifth either way, and the game never says so. A Fire Moon kicks the quilt off early. An Earth Moon wakes on the dot. With no certain Moon, it takes the ordinary time. Families differ in how they sleep, never in how long. Hard aspects never lengthen it.
- **At the party,** the petals that close round the Budling are this same quilt. That change is seen through in one go, with no wait in the middle.

### Budling

In the current playable milestone, finding the Bond Book pages for all its quirks (three in nearly every garden) makes the Hatchling ready to become a Budling. Understanding it lets it grow into itself. For the finished game, [Growing at their own pace](#growing-at-their-own-pace) expands readiness beyond those three pages. Pages found by either player in a shared garden count. Each quirk is discovered through a small encounter in the world: observe the behaviour, investigate or respond to it, then receive an illustrated Bond Book page explaining the actual chart connection with See the connection. In the current prototype, this follows the last quirk page; under D-202 it follows the broader readiness milestone and the player's intentional choice to grow. The Hatchling becomes sleepy and gently leads the player home. It leads the player through the cottage door to its indoor ground-floor cushion; the player can tuck it in and choose a bedtime-to-morning scene transition, or see the awakening naturally on their next visit; no real-world wait or change to the real-sky clock is required. The growth itself occurs while the creature sleeps, under [the petal quilt](#the-petal-quilt). It wakes with its familiar sleepy stretch, now bigger, and curiously examines its changed body and wing buds. Residents can notice and acknowledge the milestone; Mrs. Birdsong might remark that it needs a bigger sweater. Its ears come in fully (the bunny's flop all the way down, the bear's round out), its tail fills in and its markings come through. Its eyes, the way it moves and its own small sound now show its chart-made individuality. Two soft wing buds resembling unopened petals appear on its back, one in each player's colour, and they twitch when it's happy. Nothing explains them. The budling can now carry things. Discoveries are finite and saved, with repeatable, accessible opportunities to find any missed page. If uncertain birth data or an absence of qualifying hard aspects would leave the garden without a usable set of discoveries, supply enough clearly labelled symbolic personality encounters to give it a meaningful, completable milestone; never fabricate a chart contact. These are alternatives, not extra requirements for those gardens.

### The Bloom Day cake

After the Budling's first morning, the round cellar hatch with the glowing seam finally opens. This introduces a longer adolescent chapter under [Growing at their own pace](#growing-at-their-own-pace), with Bloom Day offered only after deeper shared discoveries and the player's choice, not simply after the first recipe is found. In ordinary play the Budling watches butterflies, experiments with its wing buds and tries to catch the breeze, foreshadowing Bloom. Inside is a recipe card written in both players' colours. Every ingredient comes from the two charts and from somewhere on the planet:

- **One for each person's Moon**, by element. Fire: honey from a hive on the stargazing hill. Earth: an apple from the orchard. Air: dandelion sugar from the clearings. Water: dew off the pink lily at the dock.
- **Petals for each person's Venus**, picked from flower patches in the colour of that Venus's element: peach, sage, butter or lavender.
- **A secret ingredient from the strongest contact**, the same contact behind the hatchling's favourite spot. The kind of contact decides how you get it. A conjunction: the Budling has had it under its cushion all along. A sextile: on its favourite trail, the Budling notices a clue and helps the player retrieve the ingredient, for example by carrying a small found object to a nearby matching feature. A trine: on a familiar path, the player completes a gentle environmental puzzle, for example aligning three carved star markers with nearby clues. A square: it's tangled in the Angler's line, and player and Budling work it loose together. An opposition: it's split in two halves on opposite sides of the planet, and the player walks to one while the Budling carries the other home. The sextile and trine examples are initial interaction designs, to refine through playtesting; keep the two interactions distinct. The Budling's carrying ability should have meaningful uses during the ingredient adventures. All encounters work with one human player.

Hard aspects make the fetching fussier, never the cake worse. Every ingredient is available in every season, though a seasonal version can be prettier. The recipe uses signs and aspects, not houses. When an unknown birth time makes a needed placement uncertain, or there is no qualifying strongest contact, a clearly labelled symbolic alternative keeps every garden able to finish. A garden without a qualifying contact uses a consistent symbolic secret ingredient encounter and matching symbolic wing motif from its saved genetic profile. Never label the alternative as a calculated synastry aspect. Found ingredients are saved, so players go at their own pace. **See the connection** on the secret ingredient opens the contact in Our Chart.

### The party

The players bake the cake in the cottage woodstove while the kettle goes. Make baking a short, tactile, forgiving interaction: pour ingredients into a ceramic bowl, stir with a circular gesture, decorate with the Venus petals and choose the positions of the two celestial candles. The Budling may sneak a taste and get flour on its nose. There is no ruined cake, time limit, score or penalty; offer equivalent tap actions for every gesture and an assisted/skip option that preserves completion.

The Angler, Mrs. Birdsong and Button arrive at the lantern-and-ribbon-decorated garden. Two candles stand on the cake, one per person, in their colours. When the Budling blows them out, the two flames rise and circle it the way the two stars fell together to make the egg, so the opening plays back. The luminous petals of [its own quilt](#the-petal-quilt) close around it like a bud; its silhouette changes, then the petals open on the Bloom. It examines its wings, flutters awkwardly, lifts briefly into the air and lands beside the player (adapt to the family's movement). Reprise the hatching melody in a fuller arrangement if the exploratory Our Song feature is retained; otherwise use the game's hatching theme. Keep the reveal readable with sound off and offer a reduced-motion equivalent. Record the stage portrait and date once the transformation completes.

In an active shared garden each person lights their own candle, and the hatchling waits until both are lit, even if a day apart. A solo player lights both. A garden that has properly become solo (see 14) follows the solo rule. Losing touch with the other person must never block growth forever. Save ingredient discoveries, cake preparation, each candle's state and transformation completion so that interruptions and asynchronous visits cannot lose progress or duplicate the milestone.

### The Bloom

Each family blooms its own way. The fox gets dusky ember-moth wings, and its tail tip glows like a lit wick. The bear's wings look like pressed leaves, and it wears a small crown of clover. The bunny's wings are dandelion fluff that sheds a seed when it lands. The axolotl's gills stretch into see-through petal veils while its two back buds unfold into separate, coordinated fin-wings, so it drifts more than it flies. The wing silhouettes should identify each family even in shadow. Initial extended wingspan targets relative to body height: fox 150%, bear 130%, bunny 170%, axolotl 160% of nose-to-rump body length (initial axial target). Fox wings have rounded upper lobes, scalloped lower edges, velvety felt and embroidered veins; bear wings are broad rounded teardrop leaves with matte botanical surfaces and stitched veins; bunny wings are feathery rounded fans with soft translucent edges; axolotl wings are paired rounded, layered pearl-organza fin membranes with soft undulating edges and embroidered radial threads, distinct from its head gill veils. Use soft, flexible folding, drooping and fluttering animations; folded wings can shelter a sleeping Bloom.

One wing carries each person's colour, and the strongest contact paints the pattern. For a conjunction, each wing holds half a spot, and the halves become one spot when the wings fold. Sextiles use paired stars joined by delicate thread; squares use interlocking rounded diamonds; trines use three points arranged in a triangular constellation; oppositions use mirrored crescents facing each other. The planets involved add small ornamental motifs: Sun sunbursts, Moon crescents, Mercury threads, Venus petals, Mars embers, Jupiter stars, Saturn rings, Uranus ribbons, Neptune ripples and Pluto nested spirals. These decorate rather than replace the primary aspect geometry, and all aspects are equally desirable. After dark the Bloom glows softly and lights the player's walks to the far side. Its wings open a new layer of the field journal: high nests and branches it can now reach, and shooting stars it can follow. Wing silhouettes and patterns stay readable even when the glow is turned down.

After Bloom, the companion opens new ways to explore rather than ending the game: it retrieves feathers and other discoveries from high branches, finds nests and sleeping canopy creatures, follows shooting stars and illuminates woodland trails. Celebrate the real Bloom date with an optional annual anniversary gathering and a new Bond Book portrait; offer it on a later visit if the date was missed, without penalty, streak or requirement. Keep the existing hatch-date retrospective distinct as a keepsake. An unknown Bloom date is not guessed.

Stage-specific affectionate animation direction: Hatchlings curl into a ball, take tiny stumbling steps, look up wide-eyed and squeak; Budlings hug their tails, practice fluttering, tilt their heads and chirp; Blooms shelter under their wings, take brief joyful flights, twirl and give soft melodic calls. Adapt these to each family's anatomy, inherited personality and accessibility settings.

## 6 · Charts and astrology

**Approved direction.**

### Our Chart

The game's main reference is always one tap away, indoors and out. **Wheel** is for exploring: tap a planet for its placement or an aspect line to light up both ends. **List** is for reading the full synastry: each person's planets, signs and degrees, houses where known, and aspects with their orbs. Every placement says whose it is. Both views use the same calculation, and anything that depends on an unknown birth time is marked. The full chart is available from the beginning; the bond book keeps its own pace of discovery.

**Save chart image** and **Share** show a preview and let the player choose which names and birth details appear. A full chart can reveal birth information on its own, so the game explains that and distinguishes a decorative keepsake from a full chart export. Sharing a chart never grants access to the garden.

### Accuracy and honesty

- **Birthplace.** Any populated place worldwide, found by typing, shown with its region and country, accepting accents and alternate names. The player always picks a result explicitly, and the game never silently swaps in a nearby city. Each place resolves to its coordinates and time zone. Names, birth dates and times are never sent to an outside lookup service; if place search needs the network, the game says so and sends as little as possible.
- **Time zones and daylight saving.** Ambiguous or non-existent local times get an explicit choice. Historical time-zone uncertainty is disclosed where relevant. The game never claims professional historical accuracy it hasn't verified.
- **Unknown birth times** are always supported. Houses, angles, Moon signs and aspects that depend on the time are left out or labelled, never shown as known facts. Wherever a feature needs one of them, there is a playable, clearly labelled symbolic alternative.
- **Today's sky and the pair's chart are different things.** Real-sky events (the Moon's sign today, retrogrades, full moons, meteor showers) and symbolic weather are labelled separately from the pair's lasting synastry, and presented as play, not prediction.
- **A saved chart is never silently recalculated.** Any correction to birth data is explicit and previewed.

### The pair's emblem

Each garden has a celestial emblem of two star marks in the players' colours, made from the two charts' elements and aspect types, never from degrees or raw birth data. It is a decorative motif, not a promise of anonymity. It hangs on the cottage door, sits on the certificate, and grows into **the garden's handwriting**: related patterns on cushions, keepsakes, frames, the book and textiles. Every garden's identity is equally meaningful.

## 7 · Residents and community

**Approved direction.** The [Resident Character Bible](narrative/README.md) is canon for every resident's personality, voice, humour, daily life, relationships and conversation topics, and for the community's traditions and encounters. This section sets the systems and the cast; the Bible sets who they are.

### The first three

**The Angler** is a quiet regular at the dock, kindly and patient, in a wide straw hat with a teal band, a cardigan and a long reed rod. They move along the bench to make room for the hatchling.

**Mrs. Birdsong** is grandmotherly, eccentric and observant, in oversized knits, round brass glasses, gardening boots and a hat that changes with the season. She lives on the stargazing hill with her telescope, her knitting and firm opinions about tea. Her talk is about seventy percent everyday stories and humour and thirty percent guidance, so her wisdom lands when nobody expects it. She knits the yarn from square aspects into clothes for the hatchling. Her question *"What did you notice about our charts?"* offers one observation from the pair's real synastry, and **Show me** opens the wheel with both placements lit. She notices patterns; the players decide what they mean.

**Mr. Birdsong** is always "just around": a second teacup, enormous slippers, an unfinished crossword by her chair, with no labels and no explanation. His name appears in one place only, the player's question **Where is Mr. Birdsong?**, which may appear from time to time with no introduction. She never says his name and never brings him up herself. Nothing ever confirms whether he is magical, absent-minded, simply elsewhere or even there at all. No other resident resolves it. He has no required appearance, quest or reveal. Volume I of the Bible holds the exact rules and the response library.

**Button** is her bird. He perches on her hat, interrupts conversations and steals shiny things lying around the world. In a shared garden he carries berries, flowers, shiny stones and letters between the two players. He never takes a gift one player left for the other.

### The wider cast

The community grows to about twelve to fifteen recurring residents, introduced gradually: **the Gardener** (the Moon Garden), **the Cartographer** (mapping the trails), **the Mothkeeper** (a nocturnal naturalist), **Juniper** (a cheerful, disorganised orchard keeper), **Bramble** (an elderly woodland woodworker), **Mallow** (a quiet, experimental baker), **Clover** (a young naturalist of about ten), **Peregrine** (a travelling musician collecting melodies), **Fern** (a peculiar mushroom enthusiast), **Nettle** (a prickly, lovable, secluded neighbour) and **Wisp** (a mysterious luminous being from the far side). The Gardener, Cartographer and Mothkeeper are known by their titles, as the Angler is.

No resident is assigned a gender or romantic status by design, and nothing is inferred from a name or a look. Every resident is "they", and the game never remarks on it. The Birdsong household is the one exception: Mrs. Birdsong is "she", Mr. Birdsong and Button are "he". The frog and all other wildlife are "it" ([D-102](decisions.md#d-102--they-games-from-your-charts-and-people-who-look-back)). Their approved looks are on the concept sheets in [concept-art](../concept-art/README.md).

### Something to do together

**Approved direction ([D-182](decisions.md#d-182--gardening-and-something-to-do-together), Serena, December 30, 2026).** Every named, interactable resident has at least one small, repeatable, optional activity a player can join, not merely scenery, conversation or a schedule. Passing Folk fill the streets without interaction; residents welcome you into their lives. Give each an activity that reveals who they are, enriches a visit and remains enjoyable without a prize. Existing meaningful activities count; not every resident needs a new bespoke game, crafting system or reward. Choose from their approved character Bible, available props, motions and location. Make deliberate hands-on activities use the shared [little activity scenes](#little-activity-scenes) where that improves clarity; quiet shared presence and discoveries can stay in the world.

These are the founder-approved directions to scope during each resident's build (reuse existing planned interactions before inventing new systems):

| Resident | One signature activity to share |
| --- | --- |
| The Angler | Tune the painted floats or sit and watch the pond together; keep the real-contact float puzzle and winter line-tending. |
| Mrs. Birdsong | Stargaze with her or untangle the square-aspect yarn together; keep the existing Nest and astronomy canon. |
| Button | Find a shiny little thing together; never steal player gifts or interfere with deliveries. |
| The Gardener | Seasonal, hands-on [gardening](#gardening-with-the-gardener). |
| Juniper | Gather orchard apples and fill a basket together. |
| The Cartographer | Follow a short trail and mark a real landmark on the existing map or folio. |
| The Mothkeeper | A quiet moth-watching evening, where moths are actually present; no capturing or owning them. |
| Bramble | Help finish a small wooden keepsake; a direct simple action, not a mandatory crafting economy. |
| Mallow | Help decorate or finish a little pastry, without a cooking grind or food-consumption sound. |
| Clover | Investigate a small curious discovery with them, age-appropriate friendship without responsibility for their care. |
| Peregrine | Sit and listen or join in a simple musical phrase using original/cleared music; no mandatory performance or score. |
| Fern | Look closely at fungi and recognise them in the Field Journal; no real-world foraging/food advice. |
| Nettle | Tend the gate-side plants with them or share a quiet tea. |
| Wisp | Follow a small light or notice something together in the clearing; preserve their mystery. |

The exact interaction is refined with each resident's kit and actual dependencies. No new requirement for Mr. Birdsong to appear (his ambiguity is protected). One shared-activity acceptance is part of each resident's completion in **6.2**, including a retrospective pass for already accepted residents when their turn comes; a prior approval of their body/voice/place remains valid. Do not advance residents ahead of their locations or dependencies, or let an absence block a core activity. No attendance obligations, friendship meters or required errands; a quiet visit alone is still complete.

### A world that goes on without you

Residents have days of their own, shaped by time, weather, season, personality and place. Mrs. Birdsong might take morning tea, knit in the afternoon, set up the telescope at dusk, shelter with a book in the rain and visit the orchard now and then. Residents travel, sit, craft, gather, share tea, deliver things, talk to each other and notice wildlife. Some scenes are authored; others come from controlled combinations. Life happens whether or not the player is watching, and the player can join in or walk past.

**Season-aware lives (D-199, January 1, 2027).** Each resident's work and clothes should make sense in the current season and weather. Give outdoor residents who need them modest removable warm layers; give nature-dependent occupations believable off-season alternatives. Keep essential activities available year-round, accepted identities and props intact, and no new wardrobe economy or houses. [Seasonal lives and clothing](living-rhythm.md#seasonal-lives-and-clothing-d-199) specifies the occupations and pre-build art check for 4.7 and each resident in 6.2.

The returning-player rule: the world looks as though it carried on, without the game pretending it simulated every minute while closed.

**Comings and goings: approved required direction (D-029, December 10, 2026).** [The Living Rhythm](living-rhythm.md#5-residents-comings-and-goings) gives each resident an individual schedule: engageable, busy, traveling and away. Away means absent from the whole planet without simulating an off-world location or adding resident houses. Mrs. Birdsong's Nest is the one exception (D-101): she can be at home. They leave naturally, may leave notes or traces, and return with stories or souvenirs. Keep dependable residents such as the Angler comparatively available (his day and his winter are set in [D-101](decisions.md#d-101--the-nest-and-where-the-angler-goes)); other residents may be gone for hours or days. Exact timing is tuned through playtesting. Missed guidance recurs or has a reliable alternative. No absence blocks necessary gameplay.

### An afternoon out

**Approved direction ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one), Serena, December 27, 2026).** Now and then the little one tags along with a neighbour, outdoors where you can find them both. It sits in Juniper's basket, or follows the Gardener's watering can. You can join them, fetch it, or leave them to it, and it comes home by itself.

- **You hear about it afterwards,** from the neighbour, in a line or two. The Angler's whole report, as a sketch: *"Sat very still. Frightened nothing."* A report only ever tells what happened.
- **It follows because it wants to.** Nobody is asked to mind it, and nothing is asked of you. Clover may have its company but is never left in charge of it.

### A night at the Nest

**Approved direction ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one), Serena, December 27, 2026).** Some evenings Mrs. Birdsong asks whether the little one might like to stop the night. Hers is the only resident house, so nobody else asks, and nobody gets a house for this.

- **She asks. You don't book it.** About every week or two, as a starting guess, with no counter or cooldown shown. She doesn't ask when a growing sleep or Bloom Day is near. Say no and nothing happens. Change your mind at any hour and you can fetch it.
- **While it's there,** its scarf hangs on a peg by her boots, or something else of its own if it has no scarf. The Nest's window stays empty, as [D-101](decisions.md#d-101--the-nest-and-where-the-angler-goes) needs. Ring on [the tin cups](#the-correspondence-book) and you may get a snuffle.
- **In the morning she tells you about it.** Sketches: *"We read two chapters. It was awake for the dog and asleep for the uncle."* *"It had the good cushion. I had the other one."*

### The passing folk

**Approved direction ([D-131](decisions.md#d-131--the-passing-folk-and-four-gatherings), Serena, December 25, 2026).** The general population of the world: people who come and go, so the planet feels lived in. They have no names, pages or conversations, and they can't be tapped. They want nothing from you.

- **How they look.** Handmade dolls cut from a few shared patterns, so they look related, not copied. They wear quiet undyed wools, which keeps the residents the brightest people on the planet. Each carries one odd thing: too many hatboxes, a cello case, a goose in a basket. The variety goes into hats, hair, colours and cargo.
- **What they do.** Small things on their way past. Somebody stops at a signpost, unfolds a map and turns it the right way up. Two strangers share an umbrella.
- **How to tell them from residents.** [Residents stop and look at you](#the-spotlight-stage). Passing folk nod and keep walking.
- **The ladder.** Every so often someone goes by with a ladder, always a different person. Nobody ever explains it.
- **How many.** None to three on an ordinary day, and some days nobody. More come for a [gathering](#the-four-gatherings). They arrive and leave over the curve of the planet or behind cover, never in plain view.
- **How they're made.** Much lighter than residents, because full dolls are costly on a phone. How many can be out at once is settled by trying it on Serena's phone.

### The four gatherings

**Approved direction ([D-131](decisions.md#d-131--the-passing-folk-and-four-gatherings), Serena, December 25, 2026).** One for each season. The neighbours who are about come, and the passing folk make the crowd.

- **Summer, the Long Lunch.** Smoke rises over the curve of the planet, and you follow it to a barbecue at one long table in Far Meadow. Mallow is experimenting at the grill.
- **Autumn, First Pastries.** Juniper and Mallow's apple pastries, with a queue.
- **Christmas, the carol walk.** Lanterns come round the planet before you hear anyone. The passing folk fill out the choir, and Button is half a beat behind.
- **Valentine's, Paper Hearts.** Unsigned kind notes for everybody, because a pair can be friends or family too. Button delivers the residents' notes to the wrong people. He never misdelivers a player's.

Each lasts about a week and comes back every year. You can join in or walk past, and nothing is lost by missing one. **They're free, always.** What's sold is [the dressing-up box](#other-offerings).

Still to decide when they're built: what the carol walk is for someone who has turned "Festive decorations" off, and where its music comes from.

### Conversational Curiosity

Residents speak in three ways: occasional ambient lines or gestures when you're near, ordinary tap-to-talk, and now and then an invitation to ask one or two questions. Most encounters have no question menu at all, and questions can always be dismissed. Each resident has their own rhythm: Mrs. Birdsong chats over tea but is distracted at the telescope, Nettle opens up slowly, Wisp depends on the sky. Important topics a player missed come round again naturally. Residents remember meaningful conversations and build on them. There is no friendship score, no grinding, no daily timer and no generative AI. Essential guidance never hides behind an intermittent question.

### Curiosity in the world

Five layers keep wandering rewarding: places, people, wildlife and objects, time and weather, and the surprises when they combine. A player can follow a sight or sound into another encounter without a quest. For example, Button with something shiny leads to Bramble's missing coat button, Bramble mentions music near the orchard, Peregrine is playing there, and the hatchling sits down to listen.

Things to inspect: stump growth rings, odd mushrooms, an insect under a rock, funny signs, occupied birdhouses, wind chimes, feathers, benches, footprints, a mailbox note, a secluded garden gate. Some responses change with time, weather and season.

When building the existing footprint discoveries (6.6) and snowy return scenes (4.11), use the [small surface traces technique](../asset-foundry/rendering/visual-development.md#gentle-wind-and-small-surface-traces-d-193): a few legible felt-like tracks along the actual snowy route, not a trail generated by every player step. The story determines their presence; no new progression, tracking history or mandatory cue.

**The Living Rhythm (D-029, required):** sixteen registered wildlife types: butterflies, moths, bees, fireflies, frogs, ordinary snails, owls, mourning doves, squirrels, field mice, ladybirds, dragonflies, moon-coloured beetles, bats, luminous snails and night sprites. Time, season, weather, habitat and stable per-garden schedules govern intermittent visibility. A dove may coo in the morning; an owl is eligible on roughly one in every 2–4 nights as an initial tuning target; fireflies belong to spring/summer evenings. See [the ecological calendar](living-rhythm.md#3-wildlife-roster-and-availability) for all species. No predation, deaths, forced waiting, permanent missed entries or progress locked behind rare sightings.

An ambient library of small events (a spontaneous picnic, residents sheltering together from rain, an apple harvest, a moth evening, a misplaced object, a creature parade, first snowfall), gentle mysteries (a tiny tree door, a constellation carved in stone, a table set for an absent guest, an enormous footprint), some explained and some not, and local traditions such as telescope evenings, autumn apple pastries and music during meteor showers. Ordinary events come round again with variation. Nothing is a deadline.

### Writing rules

- Residents read a contact from their own lives, Mrs. Birdsong about time and the Angler about patience, and never as a verdict on the relationship.
- Mrs. Birdsong's second sentence turns to something ordinary: *"My granddaughter brought her girlfriend over for tea last spring. Lovely girl. Terrible at baking, though."*
- The whispering tree talks about its own life (weather, squirrels, birds) and the meaning arrives sideways: *"Some trees grow sideways toward the light. They are still growing."* Lines aimed straight at the player stay rare.
- Residents can teach the game naturally (Mrs. Birdsong on stars and the bond book, the Angler on fishing and clues, Button on curiosity) but are never mandatory quest-givers.
- Residents never sell anything or pitch a purchase (see 15).

## 8 · Things to do and reasons to return

**Approved direction unless marked.** Short things to do on a visit, a longer project to come back to, and nothing that punishes missing a day.

### Little activity scenes

**Approved direction ([D-181](decisions.md#d-181--little-activity-scenes), Serena, December 30, 2026).** A deliberate activity should feel like a page of the storybook that has opened just for what you are doing. Instead of moving the doll round the ordinary game with gardening, crafting or pet play competing for the same screen, tap the invitation in the world and enter a focused close view. The distant world falls away; the little one, the doll where needed, the neighbour and just the objects involved stay in view. The founder's reference is the immediacy of dedicated activity views in Nintendogs on Nintendo DS, not its gameplay, specific interface, art or rules.

- **Hands on, not another camera.** This is the normal view for deliberate close activities, not an optional camera setting or another mode to learn. Tap a seed, place it in the soil, pour from a watering can; in a pet game tap or move the thing you are playing with and see the little one respond. Remove unrelated walking controls, HUD and scenery. Give the actual action room to be read; use the same felt, parchment and lighting language as Look Closer. Simple, large tap targets, tap equivalents for drags and gestures, a clear exit, quiet readings, reduced motion and screen-reader access. Open and close with a brief restrained storybook fade; show an honest waiting picture only when something is actually loading. No unnecessary interstitials.
- **Life around you is still life.** Spontaneous garden games, curiosity, little excursions in [Walking together](#walking-together), discoveries and the inhabitants' ordinary routines remain in the garden. Shift to a focused scene when deliberately joining a game or activity that benefits from direct manipulation, not every time something amusing happens. Keep actual locations, eligible conditions, existing chart logic, outcomes and companion personality; no compulsory participation, scores, extra progression or paid gate. The accepted Mercury rug pilot and quiet sit already use a close stage; retain their behaviour.
- **Make less work for the phone.** Extend the existing stage layer and pause/resume path in [the spotlight stage](#the-spotlight-stage), using one renderer, one live player/companion and reused shared assets, lighting and motion. Present a small set with only the necessary props. Suspend unrelated garden drawing, shadows, animations, wildlife and simulation work while playing. A hidden object may still use memory: selectively release scene-exclusive heavy meshes, textures and buffers only if measurements show a net benefit and the return can be smooth. Keep genuinely shared resources; lazy-load activity-exclusive assets and dispose of them on exit. No second full world, extra renderer, mandatory full reload or global texture/detail downgrade. Keep the single-page cap and its working fallback; use hosted-only additions where necessary.
- **Return just as you left.** Preserve the actual garden, saved stage, player and little one's identity and position, camera and controls. Restore a valid world on exit, interruption, app background/resume, or load failure without double-spawning or losing confirmed actions. Real sky/calendar rules still apply; no invented offline simulation, lost saves, duplicated rewards or reset progression. Visit-only play stays visit-only; persistent gardening uses the existing planting records and atomic saves.
- **Prove one before making many.** Phase 2.21 follows 2.20: use a single deliberate companion activity to qualify the shared stage, taking the accepted rug/Look Closer implementation as the precedent. Compare the prior world activity and focused scene on iPhone Safari (entry/exit wait, frame time, draw calls, reported memory and repeated return without accumulation or reload). Document whether memory actually improves, including peak and return cost; do not assume hiding improves memory. Then adapt deliberate companion games in small batches, keeping outdoor spontaneous variants and all accepted rules. Reuse the qualified stage for residents and gardening in 6.2/6.4; refine any activity-specific art only if needed. Do not reopen 2.10/2.11 or start this pass as part of the held 2.12 build.

### Gardening with the Gardener

**Approved direction ([D-182](decisions.md#d-182--gardening-and-something-to-do-together), Serena, December 30, 2026).** The Moon Garden should feel like a little pastoral refuge, somewhere you could happily spend an afternoon. Expand 6.4 beyond the existing plant-and-leave interaction: a hands-on [little activity scene](#little-activity-scenes) with soil, seed tray, leaves and flowers in easy reach. Sow, gently water and tend, collect seeds, arrange flowers and make little bouquets with the Gardener. The little one may watch, investigate the watering can or nap nearby using its supported motions. Keep the established Moon-sign colour, rare double bloom, dated garden history, earlier beds and the existing 20/44/68-hour growth tuning pending its review. Tending is pleasurable, not a requirement to keep a plant alive or accelerate it; missed visits never harm plantings.

| Season | What it feels like to garden |
| --- | --- |
| Spring | Sow suitable seeds, prepare beds, see new shoots. |
| Summer | Water and tend, admire and pick available flowers, arrange a bouquet. |
| Autumn | Collect seeds, prepare beds and plant suitable bulbs or hardy species at the right time. |
| Winter | No ordinary outdoor seed-sowing in frozen soil. Tend sheltered pots or seed trays, prepare beds/tools for spring, admire winter blooms (such as snowdrops), and allow only species-appropriate cold-season planting when conditions and approved plant calendar support it. The twelve-plot garden must still have something gentle to do. |

Follow the game's hemisphere/season logic; use the established [botanical library](living-rhythm.md) and verify planting windows rather than confusing winter flowering with winter sowing (e.g. [RHS snowdrops guide](https://www.rhs.org.uk/plants/snowdrops/growing-guide)). Preserve the Gardener's existing no-watering-in-winter outdoor behaviour (D-147); sheltered care is a different activity. Do not erase, kill, reset or artificially reroll existing flowers, which retain their planting Moon. No scarcity, wilt penalty, currency, chores, or new farming economy, and no need for new gardens or a greenhouse. Test all four seasons, existing beds/saves, double blooms, simple touch/accessibility, and correct return from the close activity scene. This is the **6.4** refinement; no change to the planting already in the game until the pass is built and accepted.

### Synastry in the world

- **Follow a habit.** Hatchling habits are the main discovery on ordinary walks. Follow it to an object, see what it does, and tap **See the connection** to open the contact that triggered it.
- **Tune the floats.** The Angler lends two painted floats. Turn one around a round tackle tin to match the angle of a contact between your charts; a square sits a quarter-turn apart. A visible snap invites you to check the real angle and orb in Our Chart.
- **Deliver a Mercury letter.** Carry one person's Mercury letter to the corner of the home that belongs to the house it occupies in the other chart, then turn it over to see where the other Mercury lands. Offered only when both birth times are known; otherwise an aspect-based encounter takes its place.
- **The first design test** for all of this: try two chart pairs at the same place (start with the dock, one pair with a square and one with a trine). The action, clue or outcome should change in a way a player notices, and Our Chart should explain why.

### Little Moments of Discovery

**Required (D-027).** The [cottage encounter specification](cottage-spec.md#6-little-moments-of-discovery) defines contextual discoveries: yarn, Mercury letter, Venus keepsake, Moon window memory, Saturn clock and Neptune bowl. Observe, gently interact, discover a saved object or memory, then optionally See the connection. No tap sweep, timers, permanent quest markers, or new collection book; recur when missed, support solo and accessible alternatives. The shooting-star wish jar is also required as a supported voluntary feature, with private wishes and no predictions.

### The Garden Orrery

A working tabletop model in the cottage reading nook, with two independently rotating chart rings. Choose a real contact you care about, find its two planet pieces through encounters, place them on separate rings and turn the rings to recreate the contact, replaying the garden memory attached to it. The first pair makes a working keepsake; further pairs add memories. Progress is saved, solo players can finish everything, and an invited player can contribute in their own time.

### Small returns

- **Real-sky days.** During Mercury retrograde the hatchling sometimes walks backwards, letters end up in the wrong nook and the radio picks up yesterday's song. A full moon sits in the pond. Real meteor showers fill the falling-star page. Always labelled as today's sky, and always play.
- **The Moon Garden.** Whatever you plant blooms in the colour of the sign the Moon was in that day. Ordinary visits slowly fill a zodiac bed that doubles as a record of the days you came. When the Moon crosses either person's birth Moon, about once a month, the planting gives a rare double bloom. Growth takes a little real time, and nothing dies.
- **Squares become sweaters.** Indoors, square aspects appear as a tangle of yarn. Untangle it a loop at a time with a short drag and wind it into yarn in the two planets' colours. Mrs. Birdsong knits scarves and tiny hats from it, and they hang in the Dressing Nook. A pair with lots of squares ends up with the best-dressed creature. Accessories stay on through every growth stage. The leftover strand from each one turns up in the roof of the Nest, and stays there (D-105).
- **What it did while you were gone.** Every return opens on a small scene chosen from the sky that passed: footprints in the snow leading to the pond, a half-eaten apple on the stairs, the hatchling asleep in the fishbowl nook after a misty Neptune morning. It can leave short diary lines in its own voice: *"Today I tried to catch the Moon in the pond. It would not fit in my pocket."* Scenes fit any length of absence and never suggest neglect.

### Book endings

- **Field journal.** Completing it earns a naturalist's wall plate, with favourite discoveries chosen for display. Its plant section, the Herbal, keeps pressed specimens, tree rings and each plant's planet from the old herbals, tied to the pair's real contacts ([D-068](living-rhythm.md#6b-the-herbal-plants-in-the-field-journal-d-068)).
- **Bond book.** Completing it lets the player bind an illustrated edition, choose its cover contact and write a dedication.
- **Bedtime.** At bedtime, choose one field discovery and one chart contact to weave into a story for the hatchling, and replay it with other combinations.

### Starpost — correspondence and gifts

**Approved required free core feature (D-030).** [Starpost](starpost.md) connects residents and the authorized invited person through a portable Correspondence Book, exterior cottage mailbox, optional Button deliveries and celestial paper-bird Starletters. One inbox/history is available from anywhere; the writing desk is an optional physical entry point. Residents met in play exchange contact details, send authored replies, stories, clues, gifts and postcards, including during off-world absences. Physical availability and postal availability differ under The Living Rhythm. The dock message bottle is now an approved optional delivery encounter: shared messages reach the intended other player; a solo note can wash back on a later visit. No required postal wait, daily check, paid mail or friendship score. The book can also call and find neighbours: see [the Correspondence Book](#the-correspondence-book). Private real-player correspondence and gifts require verified consent, safety, withdrawal and shared-garden controls. No new playable destinations or NPCs.

### The Correspondence Book

**Approved direction (D-123, Serena, December 24, 2026).** Her idea: the book Starpost already has becomes the neighbours' phone book as well.

Everyone you've met has a page, with a small felt portrait and their name. From there you can:

- **Look closer.** Tap the portrait and it opens their [Look Closer](#the-spotlight-stage) page.
- **Call them.** Two tin cups and a strand of yarn. You hold one, and the strand runs off over the curve of the planet and pulls tight when they pick up. A call is for now: ask what they're doing, or say you're on your way, and they'll wait for you. The conversation uses the small speech card, with their portrait. All of it is written ahead.
- **See where they are.** The view leaves you standing where you are, travels over the treetops and settles on them. You can circle them and watch for a while. "Back to me", or a push of the stick, brings it home. Nobody is moved. With motion reduced, the view changes with a gentle cut.
- **Write to them,** as in [Starpost](starpost.md).

**When someone's away:**

- **Their portrait is empty.** You see their chair, or the peg where the hat hangs. "See where they are" is greyed out, with "Away for now" beneath it. The book never says when they'll be back.
- **A call gets their message,** each in their own manner. The Angler's is mostly water, then a few words. Mrs. Birdsong hasn't noticed hers has started. You can leave a short one back, and the answer comes later as a letter.
- **A letter gets an away slip,** a little card in their own stationery that says it's safe and will be waiting. Travellers such as Peregrine may still write back from the road.

**Busy isn't away.** A neighbour in the middle of something says so in a line and can still be found. If Mrs. Birdsong is in the Nest, the view settles on her lit window. With Nettle it stops at the gate.

**The first page is your own little one.** When it's [at home without you](#at-home-without-you) you can call home. It may snuffle into the cup, or knock it off the table. "See where they are" looks in through the lit window.

**A real person is different.** In a shared garden the other player's page has letters and gifts only. There's no calling them, finding them, or seeing whether they're about.

### Exploratory prototypes

**Exploratory.** Each to be prototyped and kept only if it earns its place.

- **Our Song.** Each chart gets a short musical phrase; the two braid together over the egg and play in full at the Bloom party. Hard aspects sound different, never worse. (See 10 for where it recurs.)
- **Photo Mode.** Now planned in full as [Photographs and little films](#photographs-and-little-films) (D-089). Chosen pictures can still be saved to the books.
- **A second layer of the field journal.** A rainbow snail in the rain, a mirror pond at the real full moon, the whispering tree on breezy days, a music box in the orchard.

## 9 · Home, wardrobe and keepsakes

**Approved direction.**

### The cottage

**Approved required direction (D-027, December 10, 2026):** [ARC-001 — The Hearth Between Two Stars](cottage-spec.md) is the architectural and gameplay specification. The round rose-roof cottage becomes a wider, fully furnished, cozy home: one open living floor and a partial sleeping loft shared by both people. Ground-floor kitchen, hearth, dining, reading, washroom, companion bed/Dressing Nook and keepsakes; two default separate beds, personal storage and configurable sleeping arrangements above. Preserve the paired-star emblem, warm windows and handcrafted exterior. The current stand-in is too small to assume fit; test an initial 5–6 m diameter and actual scale/clearance before fixing dimensions. All recommendations in the specification are required feature scope; use remains voluntary and solo play complete.

The twelve houses map to ordinary domestic anchors in the same home, with two selectable chart perspectives, actual known placements and labelled alternatives for unknown birth times. Planetary furniture/motifs retain meaningful materials and interactions without duplicated floors or clutter. The tabletop Garden Orrery carries the working wheel; round rug, stained-glass window, ceiling medallion and emblem carry its quiet decorative language. Selected aspect threads appear only in the intentional Inhabitable Chart view. Contextual Little Moments of Discovery replace the old furniture-tap sweep; the Bond Book and Field Journal retain their respective roles. The house accumulates curated personal/shared keepsakes while preserving open routes, privacy and accessibility.

Move the growth ritual to the existing indoor companion bed in 5.7; retain all growth and save continuity. Once that migration is accepted, remove the old outdoor cushion ([D-203](decisions.md#d-203--one-bed-at-home)). The Mitten Spruce, cottage step and natural outdoor rest already provide outdoor resting places. A dollhouse cutaway camera, accessible stairs/tap-to-travel, warm interior lighting and sound, quiet activities and signature Cottage Window are required. The empty architectural blueprint, scaled blockout, exterior and interior shell, furniture/object studies, furnished home, synastry and atmosphere sheets are the required production sequence. See the specification for exact scope, register assignments and acceptance gates.

### The Certificate of Hatching

Name, hatch date, a portrait, the pair's two star marks and a tiny footprint signature. It lives in the bond book, can be downloaded, and hangs framed by the cottage door. An unknown hatch date is left off, never replaced with today.

### The Dressing Nook

In the hatchling's corner beside its cushion: a mirror, tiny hangers and a knitted rug. It isn't a thirteenth room. Any clothing fits any creature. Four first reactions: looking up to see its own hat, snuggling into a scarf, disappearing inside an oversized sweater, and greeting its reflection.

### The player's look

Appearance is independent of gender, and nothing is gated or labelled by it. Eight skin tones from light to deep, with blush tuned to each. Hair drawn with care for its real structure: Afros, Afro puffs, locs, box braids, twists, cornrows, coils, curls, bobs, waves, ponytails, fades, undercuts, shaved heads, buzz and crew cuts, pixies, quiffs, shags, top knots, bantu knots and more, so a player of any background finds hair that feels like theirs in any presentation. Clothing from sweaters, cardigans, blouses, overalls, waistcoats, shirts, trousers, skirts, shorts, dresses, hoodies, jumpsuits, pinafores, raincoats, winter coats and capes, plus glasses, scarves, bows, hats, clips, shoes and bags. Freckles, beauty marks, eyebrow shapes and optional facial hair. No logos, slogans, sexualised clothing, real uniforms or religious garments.

### Getting dressed

**Approved direction ([D-163](decisions.md#d-163--getting-dressed-before-the-egg), Serena, December 27, 2026).** On a first play you choose who you are after the births and before the egg. Someone's coming, and you'd like to be dressed for it.

- **Where you are.** On the round rug by the cottage's round window, with a peg rail above. Outside, two stars sit close together in the evening sky and wait. When you say you're ready, they let go, and that's the start of [the hatching](#the-egg-and-the-hatching).
- **Three small stops, in any order.** *You:* skin as eight felt swatches, then freckles, beauty marks and brows as threads on a card. *Hair:* little felt heads that turn to show the back, with colours as skeins of yarn. *Clothes:* a few whole outfits on pegs. Facial hair, glasses, single pieces, capes and the rest wait at [the Dressing Table](#the-spotlight-stage).
- **You're there the whole time.** The figure stays in view above the choices, big enough to see, and changes as you tap. Drag to turn, pinch to come close. New hair gets a pat, new clothes a look down at the sleeves.
- **Your name** comes from the birth page, so nobody types it twice. It's stitched on a label in the collar, where a tap changes it. Changing what the game calls you never changes the birth record.
- **Nobody is the default.** The figure on the rug starts in a whole look picked at random from every skin and every hairstyle. **Surprise me** picks another. **I'm ready** is there from the first second, so anyone in a hurry is one tap from the egg.
- **Easy for every hand and eye.** One thumb reaches everything. Big targets, no sliders, no tiny colour wheels. Every choice has a written name, so nothing relies on seeing colour, and a screen reader says it. Large text fits. One tap undoes. Reduced motion keeps the changes and drops the flourishes. No timer, and closing the game keeps your place.
- **Nothing here is for keeps, or for sale.** A line says so before you go: you can change any of it later at the mirror. No paid or locked things are shown, and nothing asks your gender.
- **Who sees it.** Only you, for yourself. In a shared garden the other person dresses themselves when they arrive, before they meet the hatchling. A garden from before this is offered it once, never made to stop for it.

*Little Portraits* plays here, and the opening lullaby comes back for the egg. Sketches: *"Someone's on their way. There's time to find a jumper."* *"Your name is sewn in the collar, in case you're ever mislaid."*

### Hair and clothes to choose from

**Approved direction ([D-164](decisions.md#d-164--making-the-hair-and-clothes), Serena, December 27, 2026).** The approved sheets are the list, and everything on them gets made.

- **Thirty-seven hairstyles.** Sixteen on [CH-11](../concept-art/wardrobe/CH-11-collection-r01.png) and twenty on [CH-14](../concept-art/wardrobe/CH-14-collection-r01.png), plus one founder-selected additional style (Long yarn twists), beside the buns the player wears now. Nine colours include honey brown, dark brown, natural black, auburn, honey blonde, silver, lilac, rose and [crimson](decisions.md#d-178--crimson). Every style comes in every colour. Five kinds of facial hair, and stubble.
- **Long yarn twists (Phase 3.13, founder direction, December 29, 2026).** Use the hair in the [Blue Jumpsuit turnaround](../concept-art/wardrobe/outfit-turnarounds/blue-jumpsuit/turnaround.webp) as the visual target, independent of the outfit: a full, softly rounded crown, a gentle near-centre part, dense individual rope-like twisted yarn strands with irregular curled ends, and long layers falling around the shoulders and down the back. Keep the face open and the tactile yarn structure; do not substitute the existing loose curls, straight hair, locs or the shorter twists on the collection sheets. Offer all nine approved dyes and test the live hair swap, natural sway, Look Closer, and fit with collars, hoods and capes. Make it alongside the remaining twenty-four hairstyles, not during the first six outfits.
- **Eighteen outfits,** on [CH-12](../concept-art/wardrobe/CH-12-collection-r01.png) and [CH-15](../concept-art/wardrobe/CH-15-collection-r01.png), with six pairs of shoes, nineteen accessories, and the six capes on [CH-16](../concept-art/wardrobe/CH-16-collection-r01.png).
- **The first twelve hairstyles,** ready for [getting dressed](#getting-dressed): Full Afro, Afro puffs, locs, box braids, cornrows, short coily crop, loose curls, soft waves, bob, long straight, fade and shaved head. They're chosen so that no kind of hair waits for a later update.
- **The first six outfits:** star sweater, embroidered cardigan, green overalls, golden pinafore, star hoodie and blue jumpsuit.
- **Made for its real structure.** A coil is built as a coil, a loc as a loc, a braid with its three strands. No style is another one squashed or stretched. Each is checked from behind, walking, and close up in Look Closer, on light skin and on Deep.
- **Skin, hair and hair colour are never sold.** Neither is anything in the first six outfits.

### The spotlight stage

One small lit stage, originally used two ways, now the foundation for [little activity scenes](#little-activity-scenes) (D-181). The busy world softly dims and pauses, and a character steps onto a round felt rug in a warm pool of light against a plain backdrop, parchment by day and indigo at night. Drag to turn them all the way round, pinch from full body to face, and tap for a reaction. The Face, Full and Back buttons are for building with and don't go in the finished game ([D-104](decisions.md#d-104--look-closer-without-the-buttons)). No camera swoops under reduced motion. Each character's voice plays once on arrival, respecting the Voices mute.

- **The Dressing Table** is where the player changes their look. Choices sit in a bottom tray (Skin, Face, Hair, Hair colour, Clothes, Accessories, Capes). Changes show instantly with small reactions: a twirl for a cape, a pat of new hair, a nudge of glasses. The hatchling sometimes wanders in to watch. **Done** walks the character back into the world dressed. On a first visit a shorter version opens after the births, as [getting dressed](#getting-dressed). The whole table opens from the settings, and from the Dressing Nook mirror, where it dresses the hatchling.
- **Look Closer** is for simply admiring someone: the hatchling, the player, any resident, or the other player in a shared garden. A "Look closer" link on tap bubbles and speech cards, or press-and-hold on any character, opens it. Beside the character sits a page in the style of the naturalist's notebook. The hatchling's page has its name, family, stage, hatch date, its coat colours, markings and tail, each with a warm line about what in the charts made it and **See the connection**, plus its quirks, favourite spot, current mood, silhouettes of future stages, pronouns and renaming. A resident's page is a portrait in their own voice that fills in as you get to know them. A player's page shows appearance only, never anything private.

The Astral Bloom prototype's **Field notes** page, opened by tapping the creature and zooming in, is the founder-favoured reference for the hatchling's page and is being brought over ([D-016](decisions.md)).

**Every resident gets a page like Button's** (Serena, December 23, 2026, [D-102](decisions.md#d-102--they-games-from-your-charts-and-people-who-look-back)), made along with their own body.

**Telling a resident from the wildlife.** People look back. A frog carries on being a frog when you walk up. A resident stops what they're doing, in their own way, and looks right at you: Button tilts his head, Mrs. Birdsong looks over her glasses. The first time only, their name appears beneath them in small gold running stitch, then fades. After that, the look is enough. There are no arrows and no floating markers. With reduced motion the look and the name both stay, and the name is real text a screen reader can read.

Look Closer has no stats, numbers, ratings or rarity. It's a place to enjoy someone, not to score them. Later it can supply the certificate portrait and a starting frame for Photo Mode.

## 10 · Look, sound and feel

**Approved direction for the creative target. The technology that achieves it is an open technical decision within the selected PlayCanvas engine.** D-022 establishes the [canonical visual specification](visual-spec.md), including mandatory production-aware concept sheets, four seasons and decorative layers, character expressions, natural and personalized symbolic cosmos, and celestial events. All are required; build them in the order of the [build plan](build-plan.md).

### Celestial Folkcraft

A handcrafted storybook universe: intimate like an artisan's miniature diorama, wondrous like an ancient night sky. Rounded felt dolls, knit and yarn, hand-painted wood, smooth ceramic with restrained highlights, muted brass, gently translucent leaves, rounded mottled stone, warm fine-grained paper, feathered celestial light. Recurring shapes: circles, paired stars, arches, spirals, rounded teardrops and fine curved threads.

**Founder reference (December 4, 2026).** The founder prefers the art style of the earlier Astral Bloom prototype, with room to improve. The test doll's quality was judged "fantastic", with refinement to come. The art-direction stage should start from both.

**Palette anchors:** parchment cream `#FFF3DF`, mulberry ink `#4A3F5C`, dusty lavender `#A99BC9`, apple rose `#C96872`, moss sage `#91AA78`, honey amber `#E8BD77`, pond teal `#87BDBD`, twilight indigo `#34365F`, moon pearl `#E8E4F5`. Spring is powdery and floral, summer richer green, autumn a woodland folktale, winter pearl frost with lavender shadow. Light and saturation vary; uniform pastels are avoided.

**The visual target:** readable at ordinary phone distance, with more detail up close. Soft dimensional light, subtle contact shadows, discernible felt, knit and yarn, layered plants. Avoid plastic gloss, heavy outlines, flat colour, noisy fibres, heavy bloom, constant sparkle and photorealism. A high polygon count is not the same as quality.

**A look you know at a glance: exploratory, needs brainstorming (founder, December 8, 2026).** Celestial Folkcraft describes the materials and mood. It does not yet give the game a look so distinct that someone seeing one screenshot, or a few seconds of play, knows straight away that it's Where Stars Hatch and not another cosy game. Finding that signature is its own creative task for the art-direction stage: a few things only this game does, carried through the planet, the characters, the light and the interface, and tested by whether people recognise it. Everything the first slice builds from simple shapes (trees, cottage, dock, frog, bench) is a stand-in until that pass remakes it in the game's own look.

**Textured materials for the whole game: approved direction (founder, December 9, 2026), under way.** The four Hatchlings, Button, Mrs. Birdsong, the Angler and the pond frog are felt and wool now. The player, the Budlings, the cottage, the trees and the places are still plain shaded shapes, which fall short of the visual target above. In the end everything has its material: felt with visible fibre on the companions, knit and yarn on clothes, grain on wood, mottling on stone, paper and ceramic where they belong. Three things it must keep:

- **Genetics still colour every companion.** The texture carries the material, its fibre, grain and stitching. The pair's colours still tint it in the game, so no baked texture freezes one garden's look.
- **It stays readable at phone distance,** with the detail showing up close, and never turns noisy.
- **It fits the phone's memory, download and frame budgets,** measured on the founder's iPhone.

This was first planned as one pass over the whole game. Since the felt Hatchlings it goes one character and one place at a time, through the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md) (D-078).

**Characters** keep rounded doll proportions with big round heads and one shared face language: dark oval eyes with a white highlight, soft blush tuned to skin tone, simple mouths. Sheets and designs show the range a system produces, never one fixed look that would make every garden the same. The approved concept sheets in [concept-art](../concept-art/README.md) are reference only: their pixels never enter the game, and they guide original 3D work.

### Interface as objects

Our Chart is a celestial atlas, the bond book a hand-bound scrapbook, the field journal a naturalist's notebook, the map an illustrated folio with live markers, the weather an almanac, the certificate decorated parchment, Starpost an illustrated correspondence book with Contacts, Letters and Parcels, customisation a dressing table. Small illustrations, stitched and pressed-flower accents, legible body text and sparing handwriting. No redundant journals and no currencies.

### Three ways to look

- **Wander**, the everyday view for walking and exploring.
- **Look Closer**, intimate views of characters and objects (see 9).
- **Little Universe**, the planet from far away, handmade and in good company (D-122). See [the planet from far away](#the-planet-from-far-away). A moving picture, and good for photographs.

Trees and roofs that block the view fade selectively, the camera adjusts modestly, and paths stay clear.

### The planet from far away

**Approved direction (D-122, Serena, December 24, 2026), built and accepted on December 25.** Her idea: from far off the planet looked lonely, so give it company. Nothing out here can be tapped or turned. It moves by itself, and a finger never moves it. It's somewhere to look, take a picture or record a little film. The [two mock-ups](../experiments/little-universe/README.md) show it on her own phone screen, and she agrees with the vision in them.

- **It's an overlay, and it never touches the planet you play on** (Serena, December 25, 2026). The handmade planet and its sky are a paper theatre: photographs of the approved pieces, hung one in front of another and moving on their own (D-139). It's shown while you're looking from far away and put away when you come back. The sky, stars, weather, trees and places you play among stay as they are. The only things it reads from the game are the season, tonight's Moon and the pair's two stars.
- **Getting there.** The garden slips behind a band of cloud. When the cloud parts you're in space, whatever the hour, looking at a handmade version of your world. Coming back, you hear the frogs and crickets before the cloud clears.
- **Your planet** turns its best side to you. It's plump as a pincushion, with an oversized cottage and a lit window. The trees are fewer and smaller, so the house and pond keep the outline. The season, the pond and the Angler's hat stay.
- **Mrs. Birdsong's telescope** is fat and brass, nearly as tall as the house, and pointed at you.
- **The neighbours** are the real planets, out of a sewing basket: Jupiter a wound ball of yarn, Saturn in a crocheted doily, Uranus asleep on its side. One big one, a couple of small ones and the Moon at a time, and they take turns on different nights. Most of them doze. Now and then one opens an eye, finds your planet, looks pleased and nods off again.
- **The Moon** keeps tonight's real phase. A little station sits on it with washing on the line, and an astronaut floats nearby on a long yarn tether. Small ships pass on errands, such as Starpost's.
- **The galaxy** is unspun wool in the pair's two colours, combed together like the hatchling's coat, from edge to edge. It's quieter behind the house and the planet than in the mock-ups, so they stand out.
- **Two bright stars,** one for each person, are the only stars with faces. Their closest contact decides how they behave. Conjunction: they lean together. Opposition: they gaze at each other across the whole sky. Square: back to back, sneaking looks. Trine: they drift in easy company. Sextile: they take turns winking. The game doesn't explain it.
- **The music** is its own (D-141): a slow storybook piece for harp and celesta, over the hush of space, an astronaut mumbling by the Moon and now and then a falling star. A small button turns the music off, and what's left is still soothing. The details are in [the sound plan](audio-spec.md#the-planet-from-far-away-its-own-music-and-space-underneath-d-141).
- **Room to breathe.** Everything drifts slowly, one small wonder happens at a time, and some nights everyone's asleep. The stick, the buttons and the menu fade. A small way back down and the camera button stay. With motion reduced, the faces and the company stay and the drifting stops.

**Roomier and livelier (D-142, in the game since December 26, 2026).** Serena, December 26, 2026: the look is "100% right", but it feels "compacted together" and "doesn't feel lively and full of wonder". Every approved character, cloth and colour stays, and only the planet itself changes with the seasons. What changes is where they hang and what they do.

- **The way in.** The clouds part close to the cottage's lit window, with smoke going past. Then the view draws back for about seven seconds, past the roof and the trees, until your whole world is one small round thing in an enormous sky. This is the moment to get right.
- **More sky than company.** Your planet is about a fifth smaller and sits lower. Tonight's big neighbour is larger and comes partly in from the edge, as if it's leaning in to look. The Moon goes high on the other side, with a long, clear drift of sky for the astronaut. The small neighbours are smaller still, and really far off. Nobody crowds the roof, and nothing overlaps by accident.
- **It fits the phone in your hand.** The company spreads out to the edges of whatever screen it's on, tall or wide.
- **Near and far.** Things hang at four distances, with a few loose wisps of wool drifting past in front. The view sways very slowly, a little side to side, so near things slide past far ones.
- **The sky is alive too, and there's more in it.** Serena, the same day, asked whether moving what's there is enough without adding more. It isn't, so these are new, all from the same sewing basket:
  - hundreds of tiny stars, as beads, sequins and French knots, that twinkle at different times
  - little shooting stars, faint and quick, one every ten seconds or so, somewhere different each time
  - a far-off galaxy, a spiral of lace and glitter thread, turning almost too slowly to see
  - a loose ribbon of pom-poms and buttons tumbling by, where a real sky would have asteroids
  - puffs of coloured wool, like small clouds, glowing softly and fading
  - the combed wool itself, slowly flowing
- **Everybody has something to do,** big enough to notice. The astronaut turns a slow somersault, paddles after a sock that's come off the washing line, and is drawn gently home by the tether. The big neighbour rolls lazily in its sleep. The small ones travel along slow arcs. The pair's stars act out their mood: leaning ones bump and settle, and winking ones take proper turns. The planet rocks as if it were floating in a bath.
- **Something to wait for.** Every 20 to 30 seconds, one small event, never two together and rarely the same one twice running:
  - a big shooting star that leaves a line of gold stitches, which slowly come undone
  - on rare nights, a whole shower of them
  - gold thread sewing three or four of the little stars into a constellation, then letting them go
  - the Starpost puttering by and dropping a parcel on a tiny parachute
  - the comet, on its nights, sweeping right across the sky
  - the big neighbour waking, finding your planet and beaming, and the Moon looking round to see what it's smiling at
- **Once in a while,** perhaps one visit in ten, every neighbour opens its eyes at the same moment, looks at your little planet, and goes back to sleep.
- **Still calm.** Everything drifts slowly and only one event happens at a time. On sleepy nights it's all half as fast, with stitches and stars and nobody awake. With motion reduced, the new places stay, and the drawing back, swaying and events stop.

### Talking, with their face still in view

Serena, December 22, 2026: "The speech boxes do tend to take up the whole screen when speaking." On her phone, a card with four questions covered over half the game and hid Mrs. Birdsong completely (D-089).

When someone speaks, the walking controls and the menu at the bottom slip away, because nobody is walking. The speech card takes their place. **It never rises above the bottom third of the screen,** and the rest belongs to the person talking.

- **Two short lines at a time.** A longer thought turns like a page: tap, and she goes on. Her face and hands change with each page, so a story has beats.
- **She finishes, then you answer.** The questions don't arrive with her line. They take its place in the same card, up to three at once, each short enough for one line, with a small "Just visiting" to leave.
- **The camera makes room.** You stand to one side, never in front of the speaker's face, and whoever is with them stays in the picture.
- **One voice at a time.** Narration waits until the card has gone. It never lies across the buttons at the top.
- **A passing remark needs no card.** A single line you didn't ask for, said while you walk by, appears as a small stitched label beside the speaker and fades.
- **Large text still works.** If the player's text size is bigger, there are more pages, not a taller card.

### The camera keeps hold of someone

Serena, December 22, 2026: "The camera motion can be a bit hard to control." She suggested fixing it on whatever you tap (D-089).

- **Tap someone and the view holds on to them.** They stay in the picture while you walk, and dragging circles them instead of swinging away over the grass. A small stitched ring under their feet shows who's held. Tap the ground, or walk well away, and it lets go. It works for people, companions, Button, the telescope and flowers.
- **A steadier hand when nobody is held.** Turning is slower and eases to a stop. Tilting has gentle limits, so you don't end up staring at the ground or the back of your own head. Walk on for a moment and the view drifts back behind you.
- **Nothing blocks the one you're looking at.** The player, a tree or a chair in the way fades, or the view steps to the clear side.
- **Motion reduced:** the view cuts gently to its new place instead of gliding.
- **On the bench, you can look around (D-106).** Dragging circles the two of you while you stay sitting, all the way round to the pond side, where you can see both faces and the rod going out toward you. The view opens behind you, looking at the water. The stick turns the view too, and only "Stand up" gets you off the bench. Every later seat works the same way.

### Photographs and little films

Good pictures are how other people will find the game, so taking one should be easy from anywhere. This replaces the short Photo Mode idea in section 8.

- **A small camera button** clears the screen of everything but the garden. The moment waits for you: a yawn or a landing can be held still or let run.
- **Hold on to your subject,** with the same tap as in play. Then circle, come closer, go down to a hatchling's height or up over the treetops.
- **Put the camera down.** It stays where you leave it and counts to three, so you can walk into your own picture and sit beside your companion.
- **Ask them to look.** Whoever is held glances at the camera in their own way. Mrs. Birdsong looks over her glasses. Button gives you one eye.
- **Shapes for sharing:** tall for stories, square, and wide. A few stitched frames. No filter that changes the felt.
- **A little film.** The view makes one slow turn around the subject for about six seconds, with the garden's sound if you like. It saves to the phone. This needs trying on a real iPhone first.
- **Private by itself.** Pictures carry no names, birth details, letters or chart unless the player adds them. A small "Where Stars Hatch" in the corner can be turned off.

### The Midnight Railway

**Approved (D-033).** [Rare ambient railway](midnight-railway.md) expands The Living Rhythm: a tiny handcrafted steam locomotive and carriages appear on roughly one or two nights per week, with distant quiet whistle, short scenic woodland passage and concealed departure. Sometimes coincides with resident travel or Starpost postcards. Stable schedule, no forced waits, no boarding/tickets/playable destinations, visual and quiet alternatives. Verify scale and route on actual planet before construction.

### Light, sky and sound

Morning is pearl-blue and gold, afternoon warm and clear, dusk peach and lavender with lanterns, night indigo with moonlit foliage and enough light to see the path. The sun and moon follow the real sky; symbolic weather is labelled as such. Occasional meteors, auroras and full moons. **Astral Horizon**: a subtle warm dawn and pearl-violet night rim around the planet, strongest in Little Universe. Glow is local, never a heavy global bloom.

**A living sky (D-207, January 2, 2027).** Refine the garden's live sky as a quiet Celestial Folkcraft backdrop, borrowing the layered paper-theatre technique of the accepted Planet overlay (D-139), not its fixed moving picture. Think illustrated cloth and paper, independently drifting soft woven clouds, pearl-blue and gold mornings, warm clear afternoons, painted peach and lavender sunsets and embroidered indigo nights, with restrained star twinkles and occasional meteors. Season, weather and time shape the palette and movement. Keep a live, camera-responsive sky: the actual sun and moon, lunar phases, real-versus-symbolic personalized stars, the telescope, and D-198's local clock and weather remain authoritative. Retain the 2.15 cloud-watching shapes and their interactions, the Astral Horizon, readable paths and faces, and reduced-motion still alternatives. Keep natural and symbolic elements distinct and avoid flashing, busy effects or heavy bloom. Use lightweight reusable layers, not a prerecorded full-screen video, large texture pack or additional view. The accepted SKY-001, SKY-002, LGT-001 and LGT-002 studies govern with their [production cautions](visual-spec.md#accepted-decor-lighting-effects-and-sky-studies--december-23-2026); assess whether separate cloud, sun, moon and star production elements need a supplemental sheet only when 4.4 is assigned. No new concept or motion campaign is required now. Compare matched views in the existing private Development Room before game integration; keep 4.16 Planet separate.

**The garden follows your day (D-198, December 31, 2026).** Preserve the authored first evening at the dock and its hatching/reveal, then make ordinary visits reflect the player's local time and weather with independent, reversible **Follow my local time** and **Follow local weather** settings. The time setting is on by default after the authored opening: use the device's local clock/time zone, including crossing midnight, travel and daylight saving, without asking for location. Real-weather mode is offered with a freely chosen coarse city/region or optional approximate location; it operates only with the player's informed permission and an available suitable source. Never infer current residence or weather location from either birth chart, require GPS, or store precise coordinates. Keep the city choice local and avoid unnecessary requests, keys in the client, paid providers or sensitive identifiers. Allow changing or clearing it and turning either sync off independently. When off, offline, denied, unavailable or stale, use the existing clearly labelled symbolic garden weather/visit rhythm (no claim that it is real local weather). No mandatory account, new service, or provider choice at this planning stage.

Unify the world day phase for lighting, precipitation, wildlife, resident routines and sound so they agree, with quiet transitions and safe resumption after the app has been away. Actual weather should determine rain/snow/clear conditions when live mode is available rather than snow merely because it is winter; keep the accepted storybook seasonal palette and explicitly distinguish seasonal decoration from actual conditions. Do not simulate every minute while closed or remove the purposeful authored moments. The existing telescope owns the lunar-phase discovery: it uses the calendar's approximate Moon phase and shows other targets when appropriate; keep this and the existing near-full sky cue, not a second Moon display or new permanent clock/weather HUD. If a local-time transition changes target visibility, reuse its existing astronomy presentation and keep honest limits. Location/time settings and current sync/fallback status belong in the compact Garden settings. Adopt within 4.4, 4.5 and 4.7 with 4.3 seasonal compatibility and 4.8 sound transitions.

Protect everyone's access to the game: a morning-only/night-only player, travel, a long wet spell or unavailable forecast must not permanently miss the first Angler/frog clue, telescope, the Bond Book, growth, gardening ingredients, or important resident guidance. Retain authored introductions and reliable revisit/equivalent encounters, never require playing at odd hours, changing the device clock, waiting for weather or paying to switch modes. Test deterministic synthetic locations/time zones, dawn/dusk, midnight, DST, hemisphere seasons, dry/wet change, disabled/denied/offline/stale source, returning from background, existing gardens, schedule boundaries and interrupted conversations/activities. Use existing date and weather overrides in the founder Test room; no live network or real personal data in automated tests, and one consolidated phone review before acceptance.

**Seasonal nights: exploratory, needs brainstorming (founder, December 8, 2026).** Night should look beautiful and a little hypnotic, and each season gets its own night. Fireflies belong to spring and summer evenings, not autumn or winter. Autumn nights might have fairy lights strung through the trees. Winter has snow, and perhaps strings of lights on the trees (the founder's example is Christmas lights; whether anything is tied to a named holiday is part of the brainstorm) and a snowman or two. The seasons follow the real date and the player's hemisphere. Each season's night needs its own signature, worked out at the art-direction stage alongside the distinct look above.

Gentle motion everywhere (leaves and petals, chimney smoke, curtains, lanterns, pond ripples, insects, the telescope turning), all with a reduced-motion option. Each place has its own soundscape: orchard leaves and birds, pond water and frogs, the cottage fire, footsteps on wood and a clock, wind, stone, night crickets.

**Music and sound: approved direction (D-032, refined D-183, December 30, 2026).** [The Sound of Little Stars](audio-spec.md) preserves the original Astral Bloom C-major 64 BPM lullaby for the opening, the separate accepted Planet music, and Little Portraits for appearance and portraits (AUD-003 remains open). Refine the existing garden pads/plucks into an even more soothing, beautiful outdoor score (AUD-002) and audition a distinct, very gentle original cottage theme (AUD-024) that leaves room for the fire and clock. A player may come for the sound alone; the mix should feel safe, spacious and quietly wondrous, including without music. [The settling soundscape](audio-spec.md#the-settling-soundscape-d-183) sets research-informed direction and acceptance. Re-audition sounds in place, preserving approved sources until replacements are accepted; follow [ElevenLabs-first routing (D-191)](audio-spec.md#audio-production-routing-d-191), with Sound Conservatory as backup and authentic wildlife where needed. Keep continuous music through same-theme screens and ordinary overlays, crossfade gently, preserve hatching/Bloom cues and quiet intervals. Independent Music, Ambience, Sound Effects and Voices controls; no forced sound. The [audio register](audio-register.json) tracks production separately from visual sheets.

These working principles guide that stage. Research on music and stress supports exploring slow, spacious, gentle sound; individual preferences and responses differ, so these are design targets to test with players, not medical claims or guaranteed effects (D-183):

- a slow, steady pulse, around a resting heartbeat or slower
- no sudden loud sounds, and nothing that startles: sounds fade in, and the loudest moments stay gentle
- warm, soft timbres in the middle and low registers, with room between phrases
- predictable shapes that change slowly, so the music never demands attention and never turns monotonous
- no sung words while playing, since words compete with reading
- separate volume for music, ambience, sound effects and voices, and a fully quiet option, because steady background sound helps some people focus and distracts others

**Original voices.** Tapping a resident, another player's character or the hatchling plays a brief invented phrase alongside readable text: low bubbly notes for the Angler, rising whistles for Mrs. Birdsong, a scolding chirp for Button, a sleepy trill or interrupted-puddle squeak for the hatchling. A separate **Voices** mute keeps music and garden sounds.

**Our Song** (exploratory, see 8) recurs as a music-box at hatching, sparse during exploration, warm piano in the cottage, airy on the hill, full at the Bloom and as the bedtime lullaby. Hard aspects change its phrasing and harmony, never its worth.

### Signature moments

The **Little Universe Portrait** (the whole globe, warm cottage, landmarks visible). The **Meeting of Two Stars** (two trails fold into an egg with braided music). The **Cottage Window**. **When the Pond Holds the Moon** (a real full moon in a reflecting pond, with a quiet reaction from the creature). The **Birth of Wings** (candle flames echo the hatching, petals open, first flight, the full theme). Family-specific footprints in snow or soft ground go with the return scenes.

**Share images.** Three flagship compositions: the Little Universe Portrait, the Birth of Wings and the **Inhabitable Chart**, a readable overhead/cutaway view of the round cottage with its real furniture and chosen aspect threads, selected perspective, and no persistent chart lines in ordinary play. Each reads at phone and social-feed size, shows real play honestly, carries a discreet Where Stars Hatch mark, and can include an optional public make-your-own-garden link. Private details and invite links never appear by default (see 11).

## 11 · Belonging

**Approved direction.**

Queer people exist in this world, are loved, have families and lead ordinary lives without explaining themselves. That belonging is part of the world, never an unlock or a campaign, and subtlety must not make anyone invisible. It shows the way it shows in life: dawns in pale blue, pink and white, wildflowers and butterflies in pride colours, resident couples and families of different shapes, Mrs. Birdsong mentioning that her grandson chose his own name.

The systems back it up. Chart maths never asks for gender. Solo play is complete. Sharing is private by default. Appearance choices have no gender in them. The creature has optional pronouns. The bond has an optional label (friends, partners, family or anything else). Renaming is free and reversible. Gender and sexuality are never inferred from charts, names or looks.

Exports and shared images leave out raw birth details, private relationship labels, names and invite links by default. Anything identifying can be included only through a preview and the consent of the people it identifies. Public discovery links and private invitations are always separate. Younger players get particular care. No one has to keep up a real-life relationship in order to keep playing.

## 12 · Getting started and finding your way

**Approved direction.**

### The title screen

**Approved direction (D-031):** [Where Wonder Sleeps](title-screen.md), the internal name of the title illustration, is a warm layered 2D storybook bedroom vignette: four ordinary felt Hatchling toys, limp as dolls, Mrs. Birdsong and Button, a worn bookshelf, meaningful keepsakes and an open-curtained window with moonlit trees and two stars, drawn in coloured pencil. The approved pictures lead, wherever older words differ ([D-099](decisions.md)). This symbolic room precedes birth entry and is not a playable location. The stitched Where Stars Hatch wordmark and paired-star emblem are approved, with name clearance before final adoption. Two stars trace the mark in a brief, skippable animation; static reduced-motion equivalent, inanimate toys and gentle atmospheric layers. First visit: **Play**, Settings, Credits. Returning: **Return to garden**, New game, Settings, Credits. Live accessible controls sit in reserved space in responsive phone/tablet/desktop compositions. The first permitted tap can start the lullaby if sound is on. Return-to-title and new-garden actions preserve saves and explicit recovery/replacement protections. No long opening video, ads or required account. Play leads to the existing optional introduction, then birth information and actual hatching; returning players go directly to their garden.

### The first minutes

Before a newcomer enters a birth record, a brief skippable introduction shows the real miniature world, its hatchling and the premise, so they understand within seconds what two charts create. Play and a sample couple are easy to find. The form explains in plain words why each field is needed, and unknown birth times are fine. No mandatory tutorial, account, invite, autoplay audio or long cinematic. Returning players go straight back to their garden.

### The Book of Two Stars

**Approved refinement (D-034).** [Illustrated birth entry and confirmation](book-of-two-stars.md) retains the existing three-step calculator, actual chart logic, local search and privacy, unknown times and sample flow. Your First Star, Another Star and A Sky Shared by Two use restrained parchment/paired-star styling, Button's quiet illustrated presence, compact accessible forms and celestial Sun/Moon/rising portraits; retain full chart, editable birth review and explicit optional account storage consent. The restored opening lullaby continues throughout. This is separate from the title-screen artwork workflow, whose temporary hold was released on December 10, 2026.

### Learning through play

The game teaches itself through short, optional hints as each thing becomes relevant, one at a time. Before hatching: the premise, the two charts, unknown times, the sample, the player's look, and how two stars become an egg, with the reveal left uninterrupted. First exploration: walking, the camera, tapping things and people, the door, the map. Companionship: petting, habits, Look Closer, the first bond book page, then planetary furniture, real chart connections, Our Chart and symbolic weather in plain language. The wider world: fishing, gathering, residents, landmarks, the field journal and keepsakes, each on first meeting. Budling and Bloom abilities are revealed when they arrive, without spoiling the transformations. Sharing and its privacy choices are taught only when a player goes looking for them.

[Getting dressed](#getting-dressed) counts towards it and can be skipped. Aim for a first emotional connection with the hatchling within about five minutes where possible, but never rush anyone or interrupt the hatching to hit a timer. Protect the creature's name and the first affectionate moment. Every hint can be skipped, dismissed and replayed from a permanent help page. Hints remember they've been seen, across reloads and recovery, and never restart for an existing garden or an invited player. No constant markers, tutorial rewards, new currencies or checklists.

### Core actions within reach

Our Chart, the door, the bond book and the map are always one tap away and never hidden in a secondary menu. One door button in a fixed spot reads **Go inside** outside and **Go outside** inside; walking to the door or tapping it still works too. Notifications have their own space and never cover controls. When a book, chart or panel is open, the world's labels and notifications don't paint through it, and closing it puts everything back without moving the player. Actions that only make sense in a shared garden don't clutter the solo view. Comfortable touch targets, respect for the phone's safe areas, and as little screen as legibility allows.

### Quiet controls and walking

**Approved direction (D-197, December 31, 2026).** Serena compared ordinary phone play in Astral Bloom and Where Stars Hatch and preferred the earlier game's breathing room and ground-tap walking. Refine the existing pocket toolbar and input, not the art, camera or whole UI. Phase 2.22 is a separate usability pass.

- **One quiet toolbox.** Keep Our Chart, the door, Bond Book and, when available, Map directly accessible in one tap, with the door in its familiar place. Group less-frequent tools in one compact expandable Controls tray, collapsed during ordinary exploration; keep familiar labels, large accessible targets and the Field Journal easy to reach. Contextual actions only appear when relevant. Use one clear primary action and place transient captions, names and secondary actions so they never crowd the doll or overlap controls. Fold the joystick away when idle if it remains readily discoverable and can be restored without moving the doll; keep it available at all times as a movement choice. Respect phone safe areas, narrow/landscape screens and larger text. Founder/Test room controls stay separately accessible only on authorised builds, not in the player layout. Preserve the accepted speech card, activity scenes, hiding during photographs and one-tap core actions.
- **The ground can be tapped.** Retain the existing joystick/keyboard and ordinary camera. A deliberate single tap on visible, reachable outdoor ground sets a walking destination; a new tap replaces it and manual movement cancels it immediately. Object/companion/resident taps and holds retain their existing meanings and beat ground picking; drag and pinch only look and zoom. If a subject is held, a valid ground tap releases focus before ordinary walking; tapping sky releases focus without movement. Do not move on invalid or occluded ground, while seated, speaking, in a focused activity, in a transition, or composing a photo. Preserve the existing explicit tripod/timer movement and all accepted indoor floor/double-tap/bookmark behaviour. Only Stand up gets the player off a seat.
- **Use what we have.** In the current garden `main.js:tapAt` handles indoor floors and outdoor target selection; `game.js` already routes action walks along the spherical surface, handles jetty entry/exit, bounded obstacle detours and aborts stalled routes. Add a guarded outdoor ground destination to that controller; do not create a second movement engine, teleport, force travel, or import the prototype's Three.js picking. Walk at the ordinary comfortable pace, respect collision/contact and stop gracefully at an unreachable point. Preserve companion following (including later 2.20), schedules, encounter priority, camera hold and actual arrival-based map discovery (6.1).
- **A little confirmation.** On accepting a valid destination, a restrained soft wooden/celestial tap like the old prototype's original tap cue, auditioned in the live garden. No chime on every step, failed tap, gesture or movement update. Honour existing Sound Effects volume/mute; a quiet, brief stitched destination marker also confirms the target without sound, gives way to the view and is stationary or simply disappears with Reduce Motion. Existing sound routing applies; no new vendor, asset credit or music requirement.

Reference the earlier [Astral Bloom world and HUD tests](https://github.com/sonomaserena/astral-bloom/tree/main/prototype/world) for behaviour, not its art or code architecture. The current game already supports tap-to-walk indoors and the earlier pocket toolbar requirement. Test the narrow founder viewport with a nearby resident, book and door access, drawer open/closed, joystick cancellation, rapid taps, sky/pond/obstacle/jetty and indoor transitions, camera selection/gestures, seating, conversation and photo/tripod, mute and Reduce Motion, and actual companion rejoining. Use focused input/layout checks and one consolidated iPhone review; keep hosted-only additions within the standalone fallback ceiling if needed.

### The map

An illustrated folio map of the planet with live markers, positioned from where things really are. It is one tap away and separate from the Little Universe camera. The Cartographer brings the illustrated version when they arrive; the map itself comes first in [Phase 6.1](build-plan.md#phase-6--the-neighbours), when there are more places to find.

**The map fills in as you explore (D-196).** Begin with the player's known home, their own position and any places they have genuinely discovered. Unexplored areas remain quiet, unillustrated parchment: no silhouettes, names, locked slots, hidden-destination counts, pins or other hints that reveal what is there. The folio gains a small illustration, label and marker as the player visits a place for the first time; familiar routes can gradually emerge with discovery. Derive discovery from actual in-world arrival/encounter, not camera orbit, zoom, proximity through an obstacle, looking at the globe or following a spoiler pointer. Use stable destination identities and actual current world positions; preserve discoveries across saves and visits. Old saves without discovery evidence get a safe non-spoiling initial map. Later shared play must not silently spoil another player's undiscovered places.

**Gentle wayfinding.** Tap a discovered destination to select it and see where to go, with a clear dismissible direction/marker if helpful. Keep ordinary movement under the player's control; no forced travel, teleport, added camera mode, progress score or compulsory itinerary. Keep the map easy to read and use on a phone. Serena found the earlier Astral Bloom map's navigation effective; consult its behaviour as a reference when 6.1 is assigned, not an instruction to import the old layout or saves. Build the folio with lightweight UI and existing world coordinates; test first discovery, repeat visits, save/reload, changing locations, tapping known places and absence of spoilers in the usual mobile review.

## 13 · Playing together

**Approved direction.**

Two people can share one garden from their own phones. It is always optional, and solo play is never a lesser version. The other person can visit whenever they like, contribute asynchronously and find things the first player left. [Starpost](starpost.md) supports private asynchronous messages, gifts (berries, flowers, shiny stones, letters), approved game photographs and discoveries, with Button or magical paper-bird delivery scenes. Each person lights their own Bloom Day candle. Both players' discoveries count toward growth. Before another person's identifying birth data goes to any shared service, both people see a clear explanation and give consent. How the shared garden is hosted is an open technical decision.

## 14 · Trust and continuity

**Approved direction.**

Players get a free, understandable way to keep and recover their garden across lost browser storage, a new phone and game updates. Solo play stays local-first and complete without an account. Recovery covers the chart identity and its uncertainty flags, the creature and its growth, appearance, discoveries, keepsakes and what's on display, photos and dedications, Orrery progress, choices, preferences, eligible correspondence and delivery state, eligible shared state and any purchases. Starpost recovery must respect deleted content, revoked invitations and already claimed gifts. Save and restore are explicit and versioned, with safe checks, clear errors and a preview before anything replaces an active garden. A garden is never silently overwritten and a chart never silently recalculated.

**The shared-garden lifecycle.** Leaving, revoking or replacing an invite, closing and deleting are all clear. A relationship change, absence or withdrawal must never trap either person. Where the other person's consent and deletion rights allow, a private continuation or archive is possible; otherwise the remaining player keeps only legitimately retainable, non-identifying mementos, or starts a fresh garden. The game never keeps another person's raw records, private messages, identifying artefacts or access against their wishes. Deletion and withdrawal win over preservation, and the game is honest about the limits of recalling copies already downloaded.

## 15 · Premium offerings

**Approved direction: the offerings below are planned paid content, and the first of them open on the same day as the game ([D-154](decisions.md#d-154--the-paid-work-opens-with-the-game)). Their exact shape and price are open to commercial research.** The full principles, protections and research plan are in [commercial sustainability](commercial-sustainability.md).

The core experience is complete and freely accessible. Premium offerings add genuinely desirable experiences on top of that core.

### The Observatory

**Planned premium offering. Provisional reference price: $5.99 once per garden.** One purchase opens the Observatory for the garden's owner and their invited person. There, players choose a discovered encounter and a real chart contact, arrange the stars into a constellation and attach its story: draw the dusk frog in stars and pair it with your Mercury letter, say. Constellations stay in the garden's night sky, can be revisited together or separately, and export as an illustrated keepsake, the **Garden's Memory Constellation**, with luminous threads, engraved rings and illustrated memory. The chart data behind each creation is preserved. Once the creature has bloomed, it flies up into the Observatory's sky and perches among the constellations; before that it watches from the window and joins them when it has wings.

A natural moment to introduce it: after a player places their first Orrery pair and enjoys its memory uninterrupted, the next time they look at the model a gentle optional preview shows what their own pair would become in the Observatory. Whether it is presented this way, at what point, and with what else in it, is for research and testing to refine.

### More gardens

**Planned premium offering. Price to be set by research.** One garden with the complete game is free. Players can keep more on one shelf, each with its own pair, hatchling and optional invite: a partner, a best friend, a sibling, a celebrity crush. The shelf is an illustrated collection of little universes, each shown as its own miniature globe with its hatchling, pair emblem, optional label and hatch date, without rendering several 3D worlds at once. Switching is simple and private, and gardens never mix birth data, memories, purchases or shared-garden permissions. Free backup and recovery of an existing garden is not the same thing and stays free.

### The yearly membership

**Approved direction ([D-154](decisions.md#d-154--the-paid-work-opens-with-the-game), Serena, December 27, 2026).** Around $29.99 a year, a provisional price. It holds the Observatory, more gardens, and a new story or collection each season. Whatever a member made or received stays theirs if they stop, and nothing in the free game ever needs it. The Observatory and more gardens can each be bought once instead. [The terms](commercial-sustainability.md#the-opening-day-plan).

### Gifts and printed keepsakes

**Approved direction ([D-154](decisions.md#d-154--the-paid-work-opens-with-the-game), Serena, December 27, 2026).** A garden made from two people's charts is an anniversary present, or a birthday, or a thank-you to a friend. You buy one and send it empty, and the person who opens it enters the births and hatches the egg. Certificates and bound Bond Books can be printed, with a preview of exactly what goes to the printer.

### Cousins to tea

**Approved direction ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one), Serena, December 27, 2026).** For players who keep [more gardens](#more-gardens). A little one from another of your own gardens comes for the afternoon, and the two of them potter about together. Only its looks and its way of moving cross over, never birth details, names of people, or memories. If either garden is shared, the other person has to say yes first. Both little ones' growth stays free and untouched by it.

### Other offerings

**Exploratory.** Further premium offerings are to be designed and evaluated proactively, within the protections. The candidates are listed in [commercial sustainability](commercial-sustainability.md#candidate-offerings).

**Approved: the dressing-up box ([D-131](decisions.md#d-131--the-passing-folk-and-four-gatherings)).** Paid keepsakes to go with [the four gatherings](#the-four-gatherings), which are free themselves: carolling capes, a tiny scarf for the little one, handmade ornaments, a picnic set. For [nights at the Nest](#a-night-at-the-nest), a nightcap, tiny pyjamas and an overnight bag ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one)), which Mrs. Birdsong never mentions. You buy one once, keep it, and use it any day of the year. Prices are open.

### What stays free, always

Every growth stage, the petal quilt included, with nothing sold beside it. Every afternoon out, night at the Nest and report. Privacy, accessibility, save recovery and security. A satisfying, complete core experience. Residents never sell anything or pitch a purchase, and nothing in the core is made inconvenient to push a sale.

## 16 · Later, and left out on purpose

**Deferred.** Approved in spirit; they wait until the core they depend on exists. Several are also strong candidates for premium content (see 15).

- Shared activities: a picnic, a two-part melody, a friendship bracelet, a treasure trail, paper lanterns, flower arranging, a shared storybook.
- Deeper planet decorating, which must preserve the chart-generated furniture/motif identity, required domestic anchors and clear circulation.
- A formal Lantern Festival.
- Mrs. Birdsong's Lost and Found, filled with whatever Button has stolen.
- Knocks at the cottage door from visiting residents.
- One scrapbook that absorbs the Book of Little Things, a garden time capsule and an anniversary retrospective on the real hatch date, rather than three new books.
- Rare chart-pattern markings, with one rule: every pair gets one signature mark, so no creature is the plain one.
- Companion widgets for a native app.
- Baths, tea and toys for the hatchling.
- **A visitor by post** ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one)). A friend sends a felt likeness of their little one. It stays the afternoon and leaves a diary line. The real one never leaves home, so nobody can lose it or keep it. It waits for letters between real people, and for a safe way to reach a friend who has a garden of their own. Never strangers.

**Left out on purpose:** a daycare, and babysitting between players ([D-153](decisions.md#d-153--the-petal-quilt-and-company-for-the-little-one)); public garden showcases (moderation work and privacy risk for younger players); a wishing well (a second wish mechanic); a separate tailor, postmaster or travelling stargazer (Mrs. Birdsong and Button cover them); premium random rewards from travelling encounters; and "Astral Bloom" as an in-world term.

## 17 · What this document does not decide

**Settled since this was first written:** the engine and platform (PlayCanvas in the browser, [D-011](decisions.md)), how the planet is built and walked, how characters are made (the [Folkcraft Flow](../asset-foundry/folkcraft-flow/SKILL.md) and [Make a resident](../asset-foundry/make-a-resident/SKILL.md)), and the charts and birthplace search, which run on the player's own device ([D-016](decisions.md)).

**Open technical decisions**, recorded as decisions when made:

- When and how the game becomes an app for iPhone and Android, which is Serena's plan for when it's fully ready, and whether a browser version stays beside it. Not settled ([D-155](decisions.md#d-155--the-egg-answers-and-apps-when-its-ready)).
- How player clothes and hair are made to swap.
- How the shared garden is hosted, how saves survive a lost phone, and how purchases are verified and restored.
- Performance budgets and quality settings for phones.
- The name-clearance checks (app stores, domains, social handles, trademarks) before the logo is final.

The order of building is in the [build plan](build-plan.md). What goes in each release, and the test plans, come later.

---

## Provenance

This document was written fresh on December 4, 2026 from the founder's approved creative direction. It draws on the ideas sorted in [the sorting list](../research/design-intake/astral-bloom-sorting-list.md), whose sources are the Astral Bloom blueprint and concept briefs at archive commit [`f29d451`](https://github.com/sonomaserena/astral-bloom/tree/f29d4518f5477c657517b55b853785903fb47620/docs). That archive is history; this document is current.
