# Where Stars Hatch · Development Room

**Accepted by Serena on iPhone Safari, January 1, 2027.** The lightweight directory and reusable, owner-only character studios are the approved preview workflow. Acceptance covers the room's organisation and appearance, not a new approval of every individual asset or separate performance measurement. The studio and game acceptance gates for new assets remain distinct.

Choose **Moon Garden** for the [LM-01 Round 1 review and performance notes](moon-garden/README.md). The garden loads separately under the same room lock.

Choose **The Gardener** for [CH-17, look-dev Round 1](gardener/README.md).

Choose **Juniper** for [CH-20, look-dev Round 1](juniper/README.md).

A page for judging the PBR textile library (`assets/textures/pbr/`) by eye, on a phone, before any of it goes near the game. Built December 24, 2026, for crosswalk task t3u2rr. **Serena approved the textures and the meadow on December 24, 2026** ([D-111](../../design/decisions.md#d-111--the-look-dev-rooms-textures-are-approved)). The ground, grass and moss are now in the garden ([D-112](../../design/decisions.md#d-112--the-ground-grass-and-moss-go-in-the-garden)), as the game's own code.

The cloth and the light are the game's own files now, in `game/src/look/`, and the room reads them from there ([D-125](../../design/decisions.md#d-125--one-cloth-one-light-and-a-lighter-nest)). A change made here for the room is a change for the garden, once it's on `main`.

- `game/src/look/textileRegistry.js`: the cloths and the snow, each tied to its maps by exact filename, with the numbers from the task.
- Four hair wools, from crosswalk task hwb4f1, fetched only when somebody opens **Cloths** or picks one under **Hair wool**.
- Stone and clay, from crosswalk task qwfaqc (December 24, 2026), for the Nest and the paths. Serena hasn't judged them yet.
- Planks, for the cottage's floors and door, from crosswalk tasks x9tmvf and ik2p4b (December 25, 2026): `cottage-cloths.js`, in this room only until the cottage passes on Serena's phone. The first lines of that file say what to change when it does.
- `game/src/look/felt.js`: PlayCanvas's own material and sheen, with fuzz, soft light, warm shade, fine fibres, dye, snow, season and rain added. `round: true` is for the planet, where up is away from its middle.
- `game/src/look/storybookRig.js`: the golden sun, the sky and ground light, the haze, and the rainy evening. The garden keeps its own sun and hands it over (`sun`).
- `paint.py`: redraws the doll's face and sweater pictures into `paint/`, from crosswalk task xz5tri. Run it again if the doll's model changes.
- `nature.js`: the stump, moss, grass and daisies, made in code, from crosswalk task yq2nib.
- `main.js`, `page.html`: the room and its drawer. `setDollSkinTone(hex)` is new and lives here. The game has no such function.

In the room: the test doll, Mallow's recipe book, a stump with moss, a wicker basket of yarn, and a ball for every cloth. To add a cloth, put its maps in `assets/textures/pbr/` and a line in the registry (with a `color` for its ball); the **Cloths** view makes room for it. The Angler's tackle box stood in for a cottage until the Nest was built. **With Mrs. Birdsong** stands her beside the doll from the game's own files and locked numbers. **Her own light** switches to the studio light she was approved in, though the shadows on the ground are drawn a little differently.

## The spice drawer

This is Serena's way of putting what the room is for (December 25, 2026): "every fabric we add and test is akin to when you buy ingredients for meals and end up creating a spice drawer to reuse overtime."

You buy a jar for one dish, and it's still there for the next. The Nest was the big shop. The signposts and ribbons came straight after it and needed no new cloth at all: the ribbon is its chunky knit, the stitching its yarn braid, and the posts, pegs and leaves its painted wood, brass and felt. Only the shapes, the colours and the carved pictures were new, and no Meshy credits were spent ([D-130](../../design/decisions.md#d-130--signposts-and-ribbons-on-the-paths)). Of the pictures, Serena said she couldn't tell "what's concept art and what's the game".

So before making a new material, or spending credits on one:

- **Look in the drawer.** The jars are in `game/src/look/textileRegistry.js`, and the **Cloths** view here shows each one on a ball. Colour, scale, fuzz and snow can all change, so one jar makes many flavours. The signposts' walnut and the ribbon's teal are only colours on cloths the Nest had already brought in.
- **Cook from it.** `game/src/render/waymarks.js` is the short recipe to copy, and `game/src/render/nest.js` the long one.
- **Taste against the sheet.** A familiar jar can still be wrong for the dish. The first signposts were too orange and the ribbon too minty until they were set beside the art.
- **Buy a jar only when nothing in there will do.** Test it in this room, let Serena see it, and put it in the drawer for whoever cooks next.

## Which sheets the nature and book follow

- **Stump:** NAT-005 on `concept-art/environment/COL-006-overview-r01.png`, with the bark of T04 and T05 (`T04-species-turnaround-r01.png`, `T05-species-turnaround-r01.png`). Its cap of snow is from LM-07.
- **Moss:** COL-006, and the moss edge on `concept-art/environment/G01-patch-study-r01.png`.
- **Grass and daisies:** G01, straw-coloured in winter as it is there. Each tuft is one small mesh drawn many times.
- **Book:** Mallow's recipe book on `concept-art/characters/CH-22-mallow.png`. It had been given brown leather here. It's honey cloth with a rose ribbon.

## Trees and bushes

`trees.js` grows them in code and `trees-in-room.js` draws them, one at a time, under **Trees and bushes**. Built December 24, 2026. **Serena loves the first round:** "You really outdid yourself with the trees and bushes they are lovely" ([D-114](../../design/decisions.md#d-114--trees-and-bushes-loved-and-winter-gets-dressed)). So the leaves and blossoms are point for point what she saw. The carved trunks, lights, stone, mushrooms and snow came after, and she loves those too, in every season ([D-115](../../design/decisions.md#d-115--the-dressed-trees-accepted-and-one-evergreen-planned)). They're in the garden too, from this same recipe ([D-116](../../design/decisions.md#d-116--the-trees-and-bushes-go-in-the-garden)): after changing `trees.js`, run `node tools/bake-trees.mjs` in `game/` and put the new checksums in `build.mjs`.

- **The Mitten Spruce (T07)** is the newest, and the one evergreen ([D-119](../../design/decisions.md#d-119--the-mitten-spruce-made-for-the-look-dev-room)). Serena: "They both look great". It's in the garden as the young tree ([D-121](../../design/decisions.md#d-121--the-mitten-spruce-goes-in-the-garden-and-somebody-naps-in-it)). It has no boughs to speak of. `spruce` in `trees.js` builds it from 32 stuffed pads, their fur, a running stitch down the middle and round the edge, and snow caps drawn from the same pads. Its trunk is the seventh Meshy sculpt. Short of its sheet: the snow is smoother than the pearl felt, the spring tufts are plumper, and the thumbs on the "Pad" close-ups are left off, because none of the whole-tree views have them.
- **Mitten Spruce, nightcap** is the same tree with the three things from its [plan](../../concept-art/engine/plans/T07-species-turnaround-r01.md) that the drawing left out ([D-120](../../design/decisions.md#d-120--the-nightcap-the-hollow-and-the-lantern-bough)). `story: true` in `PLANTS` turns them on. It's the one old spruce in the garden, and the one she voted for.
- **Trees:** the turnaround sheets T01 to T07 in `concept-art/environment/`. **Bushes:** BOT-029 moonleaf shrub, BOT-030 berry bush, and the shrub on COL-002.
- Each has a trunk and a list of cushions placed where its sheet has them. Boughs find their own way from one to the other, so the winter tree is the same wood without its leaves.
- **Trunks:** seven Meshy sculpts cut from the sheets, fitted by `experiments/tree-sculpts/trunks.py` into `assets/trees/T0n-trunk.bin`. The coded boughs grow out of the top of each.
- **Lights, where the sheets hang them:** brass star lanterns (PRP-008) on T01 and T04, glass drops on T02, a globe on T05, tip lights on T06. The **Lanterns** button turns them off, because cozy light is a layer of its own, whatever the season (D-022).
- **At T05's roots:** a mossy stone (NAT-001), and mushrooms (BOT-025) except in winter. `experiments/tree-sculpts/props.py` readies them and the lantern.
- **Winter:** wool snow along every bough and twig, icicles, falling snow, lavender haze and straw-pale grass. Trees stay bare, except the spruce. Bushes keep some leaves and carry snow, and the berry bush keeps its red berries.
- **Still short of the sheets:** leaf edges are a little angular close up. The moonleaf shrub is flatter and paler than BOT-029, with softer veins. Close up you can find the place where the carved trunk hands over to the plainer boughs. The festive dressings aren't made.
- A tree in leaf is 80,000 to 200,000 triangles. That's for looking at one. The garden has 34, so it needs lighter copies for the ones farther off.

## The planets

**Planets** shows the eight sleepers of [SKY-003](../../concept-art/environment/SKY-003-overview-r01.png) ([D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home)): Saturn, Jupiter, Uranus, Neptune, Mars, Venus, Mercury and Pluto, all together or one at a time. **Serena approved the eight as they are on December 25, 2026:** "I think they [look] great as they are!" Leave them alone. The Moon, the astronaut and the two stars came next, and **Serena approved those three as they are the same day:** "I approve all three, make the rest of the sky next." Leave them alone too. The rest of the sky is under [The rest of the sky](#the-rest-of-the-sky), and the planet itself under [The little handmade planet](#the-little-handmade-planet). **Both wait for Serena's eye.** Nothing here is in the game.

- `planets.js` makes the shapes and `planets-in-room.js` dresses them. No new textures were fetched. Everything comes from the drawer except three small things made here: the twist of a strand, Venus's satin (fine threads over small crinkles), and the pearl on two pins.
- **What's really there, not painted on:** every strand of Jupiter, the crochet in Saturn's ring with daylight through it, Uranus's 11,000 tufts, Mars's ribs, Venus's quilting, the stitches round Mercury's craters, and the loose wool on the felt.
- **Where the lineup won over the close paintings:** Venus is cream, not gold.
- **Where the eight differ from the sheet, and were approved anyway:** Venus's pleats are fewer and stiffer under the button. Mars's ribs are cleaner than worn corduroy. Neptune's foam is smoother, and the wave crests are less frayed. Saturn's lace is a little plainer.
- **The Moon, the astronaut and the two stars** are in `company.js`, measured off their own paintings. The socks and the jumper are knitted stitch by stitch, the blanket stitches go over the stars' edges and out behind, and the washing swings by itself.
- **Those three, still short of the sheet:** the felt is smoother, most of all on the station's cap, the suit and the stars. The Moon's wool lies in finer, straighter hairs. The stars have only a paler middle, not a light inside. The boots have no stitched cuff or sole.
- **Weight:** one planet close up is 375,000 to 835,000 triangles, and all eight are 2,080,000 in 65 drawings, before shadow. The Moon is 780,000, the astronaut 500,000 and the two stars 590,000. Everybody together is 3,240,000 in 139. That's for looking. The game needs lighter ones, which they can be, because in its sky they're small.

### The rest of the sky

**Serena approved all of it on December 25, 2026,** and asked for it to go straight into the game with the little planet. It's in: [D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home). The game reads the same cloths as this room (`game/src/look/skyCloths.js`) and lighter copies of these shapes.

**The sky** has a second row of buttons with fifteen moments, three of them for [the little planet](#the-little-handmade-planet). The other twelve are each measured off its own painting on the sheet: the two stars' five moods, everyone asleep, the comet hurrying past Venus, the post ship, the galaxy, one eye open, the Moon's phases and the cloud parting. The Moon has nine nights to try, and *Tonight* is her real one.

- `moments.js` makes the shapes. `planets-in-room.js` hangs one moment at a time and moves it. With reduced motion everything stays as painted: the faces stay, and the drifting stops.
- **The wool behind everything** is combed on the spot, tens of thousands of see-through hairs on a canvas, so nothing is fetched. It takes a second or more to appear, and the page says "Combing the wool…" while it does.
- **The approved ones haven't changed.** Saturn and Venus can now be made with one eye that opens, and the Moon with hers shut, but only for these moments.
- **Still short of the sheet:** the wool sky lies flatter, with softer locks. The stars' stitches stand out from the edge instead of hugging it. The clouds have smaller curls and a paler gold rim. Venus's satin is yellower. The comet's tail falls in many strands where the painting gathers it into one rope. The post ship's felt is smoother and its puffs are closer to snowballs.
- **Left out here:** the faraway music, which is in the game.
- **Weight:** 260,000 to 1,110,000 triangles before shadow, and 2,120,000 in 96 drawings with everyone asleep. The game has lighter ones. It hasn't been tried on a real iPhone.

### The little handmade planet

**An overlay, and nothing else** (Serena, December 25, 2026, in [D-122](../../design/decisions.md#d-122--company-for-the-planet-carrying-and-staying-home)). This planet and its sky are for the view from far away. They never touch the planet you play on, or its sky.

Under **The sky**: *Your own planet*, *From far away* with everybody in it, and *Somebody looking back*. It's also in *The cloud parts* and at the foot of *Everyone's asleep*, in moonlit snow with one window lit. Choose any of the four seasons in these five. **It went into the game at her word on December 25, 2026,** without a round of its own here.

- `little.js` makes the planet, and the hill with the telescope. The trees and bushes are the garden's own `grove` files, only read. No new textures and no credits.
- **Somebody looking back** has the real Mrs. Birdsong, unchanged, with her own movement at the telescope. The hill was built round her.
- **Where two sheets overrule the big painting:** the cottage has the low, round roof of its own sheet (ARC-001), not the tall pointed one. Neptune is deep blue and Mars rust red, as in the approved lineup. The Angler has his own hat ribbon and coat (CH-01).
- **Still short of the paintings:** the bushes have fewer flowers, and the blossom and leaves are smaller and flatter. The telescope is smooth brass, not hammered, with plain wooden legs and a flatter lens. The grass is shorter on the hill. The pink wool lies in straighter bands. Mrs. Birdsong doesn't wave, wink or laugh, because she has no movement for that at the telescope.
- **Weight,** without shadow: the planet alone 1,960,000 triangles in 48 drawings, everybody 2,500,000 in 149, the hill 1,840,000 in 73. That's for looking. In the game it's drawn instead of the garden, never on top of it, and needs lighter ones.

## The Nest

The outside of Mrs. Birdsong's house, under **The Nest**, from crosswalk task wf3s35. Built December 24, 2026. **Serena accepted it the same day** ([D-124](../../design/decisions.md#d-124--the-nest-accepted-and-its-props-sculpted)): "it literally looks damn near like the concept sheet itself!" The sculpted props below came after that, and crosswalk task qjztfp records that she looked them over on her iPhone and gave the go-ahead. It follows `concept-art/places/ARC-018-exterior-r01.png` and its two other pages. `nest.js` holds the shapes, `nest-in-room.js` the cloths, light, seasons and moments. It's all made in code but the boulders, which are the Whispering Tree's stone, and the props.

- **Moments:** the house, She's out, Reading in the rain, You've been asked in, The door open. `STATES` in `nest.js` says what each one gives away, and `check.mjs` holds it to that: no light, smoke or boots while she's out, one shadow and only when she's reading, none once you've been asked in. The door opens on a curtain with a warm glow behind it. There is no room.
- **The roof:** her own five ends of yarn are always there. Yours go in one at a time, in the order in `STRANDS`, up to 13. The game must never take one out. Going back to **A new friend's roof** only shows an earlier day.
- **Beside the door** stands the doll and Mrs. Birdsong on the step, to judge the sizes by.
- **Sizes:** the door is the sheet's 0.95 by 1.8 m. Beside that door the painted house is bigger than the 3.6 m written on the sheet, so the painting won: 4.6 m across the wall, 5.3 m across the roof and about 4 m to the top of the bun.
- **Where the sheet overruled the task:** the doorstep is one flat, mossy stone, not cobbles. The chimney is a bent tin stovepipe, not a clay pot. So neither new texture is on the house as itself, though the step borrows the clay's fine grit. The slippers are smaller than the sheet has them, at Serena's word.
- **The slippers, boots, chairs and telescope** are Meshy sculpts, cut from her own paintings by `cut_props.py`: the shoes from the doorstep panel, the chairs from You've been asked in, the telescope from `CH-02-mrs-birdsong.png`. They cost 100 credits, and the sculpts and their records are in `assets/nest/meshy/`. `nest_props.py` readies them. Meshy printed a weave over everything, so its shapes are kept and the room's own cloths go on top. It also mends a half-made plank in the chair's seat, sews real yarn stitches along the line of the painted ones, and adds loose wool to the shoes. Run it again after changing it; it only reads the sculpts.
- **The sheet has two kinds of chair.** She's home shows a kitchen chair with a rose gingham cushion. These are the armchairs from You've been asked in.
- **Short of the sheet:** no painted clouds, no fox at the open door, and Mrs. Birdsong waves you in without holding the curtain, because she has no clip for that. The ivy's leaves are plainer than the crinkled ones painted, and there's moss on the step but less of it.
- **It's drawn from one packed file,** `assets/nest/garden/nest.bin`, the same one the garden will open (`game/src/look/nestPack.js`). After changing `nest.js`, `trees.js` or a prop, run `node tools/bake-nest.mjs` in `game/`. A test fails if you forget. It holds the house four times over: close by, with the whole house in view, across the garden and far off. Points are only taken out where a surface would move by less than a few millimetres. Pieces that share a cloth are joined, and one plain shape throws the whole house's shadow.
- **Weight,** in triangles and separate drawings for one picture, shadow included, summer unless it says so:

| What you're looking at | As she approved it | Now |
| --- | --- | --- |
| The house | 1,177,000 in 79 | 385,000 in 36 |
| The house in winter | 795,000 in 74 | 206,000 in 35 |
| You've been asked in | 1,290,000 in 108 | 416,000 in 59 |
| She's out, with Mrs. Birdsong at the telescope | 1,646,000 in 121 | 827,000 in 78 |
| Across the garden | 1,213,000 in 82 | 209,000 in 31 |
| Far off | 1,213,000 in 82 | 161,000 in 30 |

  Most of what's left when she's out is Mrs. Birdsong herself. The room's own grass is in these numbers, and the garden has its own. `node weigh.cjs '[{"view":"nest","moment":"house","season":"summer"}]'` measures any view, and `EACH=12` lists the heaviest things in it. These are counts. It hasn't been timed on a real phone.
- **What changed to the eye:** set beside the approved pictures at a phone's sharpness, nothing we could find from the front in each season, or close up by the slippers. Far off, each lavender, clover and seed head becomes a few fat beads, and the roof keeps a quarter of its loose fibres, each thicker.

## The Cottage

The player's own house, under **The Cottage**. The outside is from crosswalk tasks ik2p4b, h0rjjg and vq6job, built December 25, 2026. Serena looked at the first two rounds the same day and asked for the changes under **Second round** and **Third round**. **She accepted the outside as it stands at `e6dcd39`: "It's good to go!"** The Starpost and the empty rooms came next, from b031mf. She looked at them as they stood at `6501ebd`, said "it looks fine", and OK'd three fixes: the hearth, the dormers and the cupboard. She checked those the same day: "I checked the fixes in dev room and looks good." The furniture came after that, from h2hd7k. **She hasn't seen the furniture yet.** The outside follows `concept-art/places/ARC-001-exterior-r01.png` and its two other pages for the look, `ARC-001-blueprint-r02.png` for the sizes, and COL-031 and COL-013 for the parts. `cottage.js` holds the shapes and `cottage-in-room.js` the cloths, light and seasons. `cottage-inside.js` holds the rooms and `cottage-things.js` the furniture. It's all made in code except the Starpost.

- **It comes apart in three,** as on page 1: the roof (shingles, rafters, chimney, dormers) lifts, the front wall (door, two windows, window box, lantern) goes away, and the rest stays.
- **What moves, and what it needs:** the door turns 90 degrees inward on its right edge and clears the frame and threshold. The window box and the Starpost come off by themselves. `JOINTS`, `BOX`, `LANTERN` and `POST` hold the numbers, and `check.mjs` tests the door, the lift and the three groups.
- **Hours:** Daylight, Twilight (lit windows, lantern, chimney smoke, somebody small in the round window) and Arrival (the door open). **On the steps** puts the doll and Mrs. Birdsong there to judge sizes by.
- **Second round (h0rjjg):** the house is 22 cm lower, with walls that lean in, so the eave rests on the door's arch as painted (the third round changed both). The rim's shingles are the size of the ones above it, and each has its own rose. The two front windows are wider and turned a little toward the path (`turn`), which is why the round one looks round from there. The lantern is stouter and always lit. The stones are different sizes and colours, and the cream wall has more loose fibre.
- **Third round (vq6job):** measured against the painting on a grid. The wall is a barrel now, fullest at 1.15 m and tucked in under the eave (`wallAt`). The roof is lower and reaches farther out. The round window is bigger, and the arched window and door are shorter and wider. The stones are sandstone, tan, ochre and quiet terracotta, packed closer, and each step is one flat slab with shallow seams. **The painting's stones are rosier than that:** Serena asked for the pink and mauve to go, so her word leads (D-075). The wall is darker under the eave, and that shade leaves when the roof lifts (`G.walls`). The windows and lantern glow amber by day. **Without the vines** hides whatever grows or falls on the roof, to see its line.
- **Sizes:** 7 m across inside at the floor, from the blueprint. The painting is much squatter than the blueprint's house, so the painting won on height: the eave is at 3.04 m, not 3.4, the shingles stop at 5.55 m, not 7.25, and the door is 1.94 m tall and 1.33 m wide, not 2.2 m tall (`SIZE`). Inside, it's about 7.2 m across at the fullest and 6.5 m at the top of the wall.
- **Moved a little:** the stained window sits 9 degrees farther back than drawn, so it doesn't crowd the shutters from the path. The two dormers moved to stay hidden from the front and clear of the chimney.
- **Dyes:** the rose and the cream are dyed deeper and warmer than their swatches, so they come out near them in this light.
- **Short of the sheet:** no [pair's emblem](../../design/game-design.md#the-pairs-emblem) on the door, only the sheet's two stars. The painted wool is still softer and hairier, because the loose fibres here are printed on, not raised. The painted chimney has smaller, rounder stones. The view through the glass is a flat picture.
- **The Starpost (b031mf):** PRP-023, sculpted in Meshy from Serena's sheet as a box, a door and a flag, then hinged, thinned and repainted by `mailbox.py`. 11,242 triangles, 85 cm to the roof's peak. The door swings 110 degrees and the flag 90, both clear of the box (`mailbox_clear.py`). **Mail waiting** raises the flag and puts a letter in the slot. **Open the mailbox** opens the door. At twilight a small warm light catches the brass star. The stones, moss, felt edge and letter are made in code. The five sculpts cost 120 Meshy credits and two of them were rejected; all are kept in `assets/starpost/`, with [its record](../../assets/starpost/asset-record.json).
- **The rooms (b031mf):** the loft, stair, hearth, washroom, windows from inside and ceiling, with no furniture, after `ARC-001-interior-r01.png` and `ARC-012-stair-clearance-r01.png`. **Open the front** also takes away the front quarter of the roof, as the sheet does, or the loft can't be seen. **Up in the loft** stands the doll at the rail. **Washroom door** and **Mirror cupboard** swing those. The rooms are drawn only when something is open. It doesn't snow on them.
- **Room to stand,** from the step to the underside of the rafters, for the 1.7 m doll (`headroom()`, and `check.mjs` fails if any of it drops below 1.77):

| Where | Headroom |
| --- | --- |
| Steps 1 to 7 | 2.99 m down to 2.00 m |
| Step 8, where the stair turns | 1.82 m |
| Steps 9 to 13 | 1.96 m down to 1.89 m |
| Stepping onto the loft | 1.80 m |
| Along the rail, middle | 2.12 m |
| Along the rail, 0.8 m either side | 2.01 m |
| Along the rail, 1.2 m to the left | 1.78 m |

- **The dormers** are little bays now, hollowed out from indoors to the windows that were already outside (`BAY`, `hollow`). **The cupboard** (FUR-018) opens on its tall side: a rail, two bare hangers and a low shelf, as on its First visit picture. FUR-018 draws the stair climbing the other way, so the cupboard is its mirror image.
- **Where the rooms leave the blueprint, and why:** the blueprint's house is taller than the one Serena approved, and its stair would have come out with 1.05 m over it. So the loft floor is at 2.30 m, not 2.50, and its edge is 23 cm nearer the front. The stair has 14 rises and arrives farther in. The rafters are slimmer indoors and the ring beam higher. The hearth is dead centre, between the two dormers, as the sheet's picture has it and its plan doesn't (172 degrees). Its opening is 1.44 m wide, not 1.6, and its mantel runs from 1.36 to 1.63 m, not at 2.30, so the loft doesn't hide it. The washroom runs from 118 to 148 degrees, not 158, to leave the hearth room. The rail follows the roof down at each end.
- **The furniture (h2hd7k):** both floors, after `ARC-001-furnished-r01.png` and its pages, COL-014, 015, 016, 032, 033 and 034, FUR-001, 002, 012, 015 and 018, and PRP-010, 013 and 014. About 92,000 triangles, all made in code but the armchairs and the growth bed: no new textures, no painted maps. `PLACES` says where each thing stands. Everything that shares a cloth is one drawing, so the lot costs about a dozen. With only the door open you get what a caller would see. Shut up, the house draws none of it. The fire is lit day and night. The lamp, moons, candle and fairy lights come up at twilight. The clock ticks and the goldfish swims, and both stop when motion is turned down.
- **Room to move among it,** which `check.mjs` tests: nothing is in the wall, the roof, the stair or anything else, and both doors swing clear of it all. The loft’s path is about 75 cm wide between the quilts and the rail. The tightest spot downstairs is 52 cm between the table and the kitchen counter.
- **Where the furniture leaves the sheets, and why:**
  - The big painting shows the beds feet first. FUR-001 and the plan lay them along the wall with their feet together, so that's how they are.
  - The poufs are cream and sage, from COL-032. The painting has a lavender one.
  - The painting has a small black stove. This is FUR-015's cookstove, with the red oven door.
  - The peg rail is at 2.46 m, not 2.10, because the round window's frame is in the way.
  - The hearth is centred, so the clock, plate racks, knitting basket and counter have each moved a few degrees along the wall. The armchairs are 10 cm farther apart than drawn, to walk between them.
  - The washroom is narrower than the plan's, so the tub stands on the other side of the washstand, with the stool beside it. From the room you see the washstand through the open door, and the tub only from above.
  - The cabinet and the keepsake chest are painted on their backs too, because the open front shows those.
- **The first round of fixes (t9s30m), all in code:** the tub, washbasin, teacups, candle dish and mixing bowl were drawn inside out, so you saw through them; they have bottoms now. The door arch's stones stop inside the wall, and the front door has a honey frame indoors, as the entry painting has. Behind the door the wall opens out wider and flatter (`INNER`), because an arched door can't swing in through an arched tunnel. It clears the frame by 4 cm, and `check.mjs` tests it. The dining chairs have a real round hole through the crest. The walls the rooms see are a paler cream felt of their own (`wall(…, 'in')`), and `TREES` gives each piece its own shade of honey wood. The loft's rail has about half as many posts, and stouter ones. From outside, nothing changes.
- **The armchair and the growth bed (t9s30m):** FUR-004 and FUR-002, sculpted in Meshy for 60 credits, then thinned, re-dyed and re-corded by `soft.py` into `cottage-soft.js`. The chair is 5,540 triangles, used twice, and the bed is 6,819. No picture maps: they wear the room's own felt. The cushion and the willow basket are made in code, because Meshy's went lumpy and thorny once thinned. The throw is a separate piece, to tuck over whoever sleeps there. The originals and [their record](../../assets/cottage-soft/asset-record.json) are in `assets/cottage-soft/`.
- **Left out:** the plan also has a letter board, a framed certificate, height marks and a log basket. The task didn't ask for them.
- **Short of the sheets, inside:** the chimney outside doesn't stand over the hearth inside. That's how the big cutaway paints it too, so it stays. The inside of the hearth isn't as dark as painted. The views out of the windows are flat pictures.
- **Weight,** in triangles and separate drawings for one picture, grass and shadow included:

| What you're looking at | Weight |
| --- | --- |
| Summer | 414,000 in 50 |
| Winter | 334,000 in 50 |
| Spring | 400,000 in 50 |
| Autumn | 401,000 in 50 |
| Summer twilight | 415,000 in 60 |
| Summer, front open, furnished | 477,000 in 57 |
| Winter, front open, furnished | 420,000 in 57 |
| Summer twilight, front open, furnished | 477,000 in 67 |
| Summer, roof lifted, furnished | 580,000 in 71 |
| Summer, front open, doll in the loft | 681,000 in 71 |
| Summer, arrival, the door open | 538,000 in 70 |
| Summer, with both of them on the steps | 1,047,000 in 101 |

  The furnished rooms were to stay under about 580,000 in 70, and do, but for one drawing with the roof lifted. To get there, the lifted roof's stitches are simpler, since they're seen from farther off. The doll is most of the extra where there is one. These are counts, and it hasn't been timed on a real phone. The game will need lighter copies for farther off, as the Nest has.

## Where it departs from the task, and why

- `mat_yarn_braid_ao.jpg`, `mat_wicker_reed_ao.jpg` and `mat_hair_locs_twists_ao.jpg` arrived inside out, with raised strands dark. The shader turns them over. The files are untouched.
- Each roughness is the cloth's average. The map's own average is divided out first, or 0.92 would come out nearer 0.75.
- Dyes are brought down by a third (`even`) so a swatch looks like itself in full light. Without that the deepest skin came out about 30% too bright and read as mid-brown. The light also washes the red out of pale cloth, so the lighter tones are dyed slightly warmer (`warmed` in `main.js`). The forehead now measures within about 12% of the CH-10 swatch in each colour. The palest can't get as bright as its swatch, and the deepest is a little redder than its own.
- **The skin's blotches** were in the model's own picture: two browns smeared together, which showed once they were dyed lighter. That picture isn't used any more. `paint/doll-face.png` holds only thread and blush, so the skin is the dye and nothing else.
- **The face** is sewn in brown thread like Mrs. Birdsong's, with a soft uneven edge, where the black paint used to be. The blush on the nose is from CH-10.
- **The flecks** in the felt are Mrs. Birdsong's own wool tile, laid at her scale. On deep skin a fleck is a lighter thread of the same dye, never cream.
- **The sweater's collar, cuffs and hem** are even bands now. The pattern on the chest is as it was.
- Fuzz fades on very dark cloth. Cream fuzz was turning black hair grey.
- Snow stays off the doll's hair, where it looked like salt.
- The knit and the hair let their depth maps darken sunlit cloth too. PlayCanvas leaves that off, which is most of why the knit looked flat.
- The doll's own hair is one flat near-black, darker than Black on CH-11, and it hid the new wools. They're dyed Black or Dark brown from that sheet instead. **Yarn, as before** still has the old colour.
- The painted wood came with no depth map, so its grain is darkened from the bump map, and the stump's bark from its own shape.
- **The stone isn't cobbles.** `mat_stone_cobble` is ambientCG's PavingStones128: straight-sided blocks laid like bricks. The Nest's sheet (`concept-art/places/ARC-018-exterior-r01.png`) has one flat, mossy stone at the door. For that, model the stone and keep the map's joints off it, or fetch a rounder map.
- The stone's depth map arrived the right way up, so it isn't turned over: heights worked out from its normal map agree with it (+0.47), where the braid and wicker disagree (-0.93, -0.95).
- No numbers were given for the stone and clay. Theirs are set by eye, with no sheen, so they get no fuzz.
- No bump or tiling was given for the metal, so those two are guesses (0.30 and 4).
- **The cottage's planks** aren't in the registry yet. That file is the game's, and `game/` waits until the cottage has passed on Serena's phone. Their depth map arrived the right way up, so it isn't turned over: heights worked out from the normal map agree with it (+0.78).
- **Three more came with the planks and were turned down** (December 25, 2026). The roof tile was square-cut pantiles in straight columns, the fieldstone a flat rubble wall, and the cast iron riveted sheet metal. The cottage's shingles and stones are modelled in felt instead. The Mars stove (FUR-015) uses the muted metal, dyed `#4A3F3C`, at a roughness near 0.72 and a metalness near 0.25.

## What to look at

Beside Mrs. Birdsong the library's knit now shows its cables, but they're still printed on, not raised, and the doll's skin has the colour of her wool but none of the loose fibres that stand off it. Maps can't give the thick, raised yarn on CH-10: hers is modelled. 

The same goes for hair. On CH-11 a coil, a loc and a braid are thick, separate ropes of wool. The doll has one short coily crop, so all four wools sit on that shape. Locs and twists shows most. `mat_hair_braids` is a very fine jersey (Poly Haven's `knitted_fleece`), with no plait in it, and `mat_hair_coils_tight` is a suiting bouclé with a faint window-pane check. Real braids and locs have to be modelled.

The doll's trousers poke through the sweater's hem at the hip. That's the model, not the cloth, and it's the same doll the game uses.

The library looks strongest on wicker, braid, moss, painted wood and brass.

## Running it

`npm ci` in `game/`, then `bash build.sh`. `node check.mjs` checks the library against its numbers and files. `node shots.cjs OUT '[{"name":"a","view":"doll"}]'` takes pictures. `node phone.cjs OUT drawer`, `hair`, `cloths`, `birdsong`, `trees`, `sky`, `heavens`, `planet`, `faraway`, `nest`, `moments`, `cottage` and `indoors` press the buttons at iPhone size.

**December 24, 2026, on Serena's iPhone:** the first build drew the doll's hair and nothing else. Every part with bones was missing, shadow included, while Mrs. Birdsong was fine. It couldn't be reproduced here, so the cause isn't proven. Later that day Serena confirmed that the whole body shows, and that the knit is good. The two things that set the doll apart from models known to draw on that phone were taken out: a shader hook in the step that bends the body, and 32-bit triangle lists. The page now also looks to see whether the body is really on screen. If not, it tries the game's own doll file, then PlayCanvas's plain shader, and says so at the bottom of the drawer. `?way=1` and `?way=2` show those two on purpose. Once, in a run that switched to the second, the skin came out redder and blotchier; nine more runs didn't repeat it.

Checked in a desktop browser pretending to be a phone, with software drawing. **Speed, warmth and memory on a real iPhone or iPad haven't been measured.** The library's maps take about 150 MB of graphics memory (worked out from their sizes), and the hair about 65 MB more once it's fetched.

Its private page is `wsh-lookdev-room` on Cloudflare, published with Serena's OK on December 24, 2026. Pushing a change to `lookdev-pbr` republishes it through `.github/workflows/deploy-lookdev-room.yml`. `python3 key.py` makes new links. Serena's link and the guest link (made for Gemini) are separate: raise `GUEST_ROUND` in `worker.js` to shut guests out without touching hers. `node --test gate.test.mjs` checks the lock.

## Characters · Accepted room workflow

Serena can open **Characters** → **All character studios** or bookmark
`/characters/` after opening her usual private link. The static list fetches
no models. Each Budling loads its own studio.js with the original model and
optional voice embedded. Drag, pinch or scroll, tap to pat, swipe the face row,
try poses and Carry, then His charts → Done. Reset returns to the front.
‹ Characters returns to the list. The Gardener and Juniper keep their original
paths and permissions. A guest link cannot enter Characters, including its
bundles. The Worker gate covers this deployment only. Source custody and
older standalone deployments are unchanged.

### Publishing a resident or Budling

1. Save the studio, master, model and records on its source branch. Verify
   `git ls-remote origin refs/heads/BRANCH` and inspect the exact commit.
   Review HTML, imports and network use before publishing code on the owner's
   origin. Keep secrets, external requests and shared room dependencies out.
2. On lookdev-pbr add a characters/catalog.json entry with a unique slug,
   name, Accepted or Provisional status, branch for provenance, full commit,
   studio path, model and optional voice. The commit alone selects the files.
   Both first examples use e28db884 (Bear matches main ee6ee5d2). Serena's
   acceptance of Axolotl supersedes the saved studio's earlier review note.
   No source merge or game integration. Keep pinned commits reachable.
3. Future kits should supply page.html with the module slot, main.js and
   pose.js using the Bear controls and Three version. Import the model as
   ./NAME.b64 and optional ./voice.b64. For other resident rigs, add an
   explicit adapter in characters/build.py for reviewed inputs and test its
   controls. Keep props inside that studio. Change the index grouping for
   residents. Replace standalone publish.py, new Worker and key steps in
   future kits with this catalog and room workflow. Leave old previews up.
4. From the room with game dependencies installed, run
   `node check.mjs`, `node --test gate.test.mjs` and `bash build.sh`
   (includes built-file tests). For a studio-only rebuild use
   `(cd characters && npm ci --ignore-scripts && python3 build.py)`
   then `python3 directory.py && node --test characters/preview.test.mjs`. Check the phone layout,
   requests and controls. Push only lookdev-pbr. Verify the existing Deploy
   the look-dev room run, anonymous 404s and owner review. No guest grant
   without Serena's direction. Revert the room change to restore 28614b70
   behaviour if needed, keeping the same key.

First pass: library and eight focused checks passed. Chromium at 390 × 844
requested only the list and selected studio pages and bundles. Continuous
software rendering timed out during input. A bounded retry with animation
frames paused exercised controls and navigation. The owner subsequently approved the reorganised Development Room. Character asset approval remains separate, and no new quantitative iPhone motion report was supplied. Keep loading checks separate from animation timing.

**Fox: Accepted, January 1, 2027.** Serena tested the pinned Fox (`7ee1be4b`) on her iPhone and approves his
appearance. That supersedes the saved studio's earlier review note. His game review is separate.

**Bunny: Accepted, January 1, 2027.** Serena tested the pinned Bunny (`94f7f997`) on her iPhone and approves
her. That supersedes the saved studio's earlier review note. Her game review is separate.

**Carrying them: Accepted in the pose studio, January 1, 2027.** Serena tested this in the Development Room and said “Claude is done with carrying them home and I approve after testing in dev room.” This is approval of the isolated poses only; later gameplay integration and actual Carry home remain unassigned. Published preview quality and limits are in the pinned studio README.  The 2.16 pose studio, pinned at `a66dc2e2`. It is the player with the
four Hatchlings and Budlings, drawn with the game's own modules from the same commit, so `build.py` has a separate `carrying`
adapter and the list has a heading for the player. It is not in the game. Roll back by removing its catalogue entry.

## Development Room · Accepted January 1, 2027

Acceptance criteria from 35fb243c: five sections without a renderer, maps or
models at entry. Only documented pending previews in review. Each link opens
a named stage with status, touch controls and a way back. Preserve ?way=1/2,
the separate studios and the owner-only Characters boundary, including assets.
Serena approved the deployed directory at `eab960dc`: “new dev room is done and I approve it needs to be marked as approved”. No game integration or new candidates are authorised by this approval.

The directory build uses ImageMagick to extract the existing BRD-001 title
panel. Run the full build first. The catalogue in directory.py incorporates
characters/catalog.json, projecting restricted rows only under characters/.
Keep decisions on the record, never infer them from publication. Check main
at 5f9023ca, especially D-134, D-144, D-146 and D-150, before using older
round notes here. The initial queue is empty. Everything is in Places &
scenery. Each shared view uses stage?view=ID. The renderer still shares its
base scene and doll diagnostics after selection. Local static servers must
resolve /stage to stage.html like Worker Assets does.

Library check, six gate tests and five built-file tests passed. At 390 × 844
Chromium requested only HTML and the 59 KB title for guests, plus the gated
list for the owner. The directory and character index navigated without a
renderer. Keep the gate tests separate from mobile route simulation.
Rollback by reverting this pass on lookdev-pbr to restore 35fb243c.
A Winter tap timed out at 1× under software drawing. One retry at 0.5× with
a longer timeout confirmed the snowy tree, selected season and Back with no
page errors. Serena subsequently approved the Development Room on iPhone; no separate motion, memory or thermal measurements were supplied.
