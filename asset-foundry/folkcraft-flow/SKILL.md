---
name: folkcraft-flow
description: "Make or remake anything a player sees in Where Stars Hatch so it matches Serena's approved art and the Celestial Folkcraft look: companions at every age, residents, the player, animals, props and places. Use when asked to build, rebuild, fix or check how something looks in the game, or to bring a character from its sheet or its Animation Workshop clip into the game. Not for drawing concept sheets, writing player text, or flowers (use the Botanical Foundry)."
---

# The Folkcraft Flow

How the felt axolotl was made, written down so everything else in the game can be made the same way. Serena loved her in a [Muse clip](../../design/animation-references/README.md) first, then as a test model, then in the game. She came out right because each step chased a picture Serena already loved.

**One rule holds it together: Serena's latest word leads, then her approved art, then the model** ([D-075](../../design/decisions.md#d-075--the-art-leads-the-model-follows)). The taste behind it is [Celestial Folkcraft](../../design/celestial-folkcraft.md). This page is the order of work. It doesn't replace the [Asset Foundry](../README.md)'s checks.

## The flow

Work on one character or thing at a time, from start to finish.

1. **Meet the art.** Open the approved sheet and look at it properly. Write down the five or six things that make this one itself, such as the fox's burnt orange, woolly curls and cocoa paws. Check [the ledger](../../design/looks.json) for where it stands and what Serena has said.
2. **Film it.** This is the [Animation Workshop](../../research/animation-workshop.md), and it comes before any building. Ask Muse for [the motion study](../../research/animation-workshop.md#the-motion-study), or use the one on file. Read the clip twice: once for movement (what moves, where it bends, what settles late), and once for the look (how the wool catches light, how soft the cheeks are, how the eyes sit). If Serena loves how a clip looks, that look becomes the target beside the sheet. The ear patterns and colours in a clip belong to a sample couple, so don't copy them.
3. **Build it outside the game.** Start in `experiments/`, as the [felt axolotl](../../experiments/felt-axolotl/README.md) did, so nothing in the game limits it. Go in this order: the whole shape in plain felt, then the colours, the face, the wool, and the yarn and stitching last. Put it beside the sheet and the clip every round. If the shape is wrong, rebuild the shape. Give it bones for everything the clip showed moving, and keep the gaps the [negative-space standard](../../research/hybrid-asset-production-plan.md#41-mandatory-negative-space-and-articulation-protocol) asks for.
4. **First look, on Serena's phone.** Put the candidate on its own isolated interactive page under **Characters** in the existing private Development Room ([publishing steps](https://github.com/sonomaserena/where-stars-hatch/blob/lookdev-pbr/experiments/lookdev-room/README.md#publishing-a-resident-or-budling), D-200). Use the exact source commit and owner-only gate, loading only that candidate. Give her the existing room link/controls after verifying the live page; **never make it a Claude artifact** or a new Worker/key per character. No alternative host or spending without her direction. Don't start on the game until she loves it.
5. **Bring it into the game unchanged.** Use the same shaders and colours, lit by the garden. Then connect what makes it a couple's own: colours, Moon marks, Venus patterns and tail. Add all fourteen expressions, the late-settling ears and tail, and the choices in the Test room. Run the pictures below, the Foundry's checks and the tests for what changed.
6. **Second look, in the game, on her phone.** Tell her anything that was left out, in the same message. When she accepts it, put her words and the date in the ledger.
7. **Pass it on.** Add what worked and what didn't to this page. If a movement still feels off, film it from the game and ask Muse for a dress rehearsal in felt.

**Stuck because the art doesn't show something?** Make a [helper picture](../../design/decisions.md#d-133--helper-pictures-from-elevenlabs) with ElevenLabs at any step: the back of a collar, a paw close up, the middle of a turn. Don't guess, and don't wait for a new sheet.

Steps 4 and 6 are the only times Serena is needed. Everything else is ours to do.

## The pictures

Run these from the repository root, after `npm ci` in `game/`. They use software rendering, so they show the look and say nothing about speed.

```sh
# the sheet's four views above, the game's below, at one size
python3 asset-foundry/folkcraft-flow/tools/look.py fox
python3 asset-foundry/folkcraft-flow/tools/look.py bunny --stage budling
# a Workshop clip above, the game below
python3 asset-foundry/folkcraft-flow/tools/look.py bunny --clip design/animation-references/bunny-hatchling-motion-reference.mp4 --at 1,10,12.5,24
# eight moods, eight colour pairs, or four times of day
python3 asset-foundry/folkcraft-flow/tools/look.py axolotl --set moods
# the real game, through the Test room
(cd game && node build.mjs) && python3 asset-foundry/folkcraft-flow/tools/garden.py axolotl
```

They cover the companions. Residents and props need their own framing the first time one goes through.

![Approved art above, the game below, December 22, 2026](../../design/look-check/2026-12-22-companions-beside-art.jpg)

## What Serena has loved, and what she hasn't

Read this before making choices the sheet doesn't settle.

- **Loved:** big low eyes, round cheeks and plump frills. Real wool standing off the surface, with loose threads at the edges. Brown stitched eyes with two soft highlights. Yarn trim and a seam down the middle that look sewn. A dozing face with curved lashless lids. A walk that belongs to that animal alone.
- **Not this:** smooth clay or plastic shine. Hard facets. A wool pattern printed on, which read as freckles. Violet-black eyes. Bright white or yellow felt where the sheet is warm.
- **Colours stay fresh.** Two people's colours can mix to brown. `fresh()` in `game/src/core/felt.js` gives the lost colour back.
- **Night keeps its little ones readable.** They dim with the garden, a bit less than what's around them, and a lantern warms them.

## What each kind of thing is made of

Same flow, different craft. Not everything should be fluffy.

**Look in the spice drawer first.** Every cloth tested in the look-dev room is there to use again, so check [what's already in it](../../experiments/lookdev-room/README.md#the-spice-drawer) before making a new material or spending credits.

| Kind | Made of | How far it's proven |
| --- | --- | --- |
| Companions | Plush felt, loose wool, yarn, stitched eyes | Proven on all four Hatchlings. Share `fresh()`, `needle()` and `spline()` from `game/src/core/felt.js`, and the studio in `game/src/render/felt.js`, where each kind brings its own cloth. Start a new one from the bear's two files, `felt-bear.js` in `core` and `render` (the bunny's for one that hops, the fox's for one with two colours of felt). The drawn face's patches are shared, in `render/felt-face.js`. |
| Human residents and the player | Loose felted wool like the hatchlings', with eyes and a smile that look sewn ([doll skin](../../design/doll-skin.md)), real knits and corduroy, yarn hair and beards | Proven on [Mrs. Birdsong](../../experiments/felt-birdsong-skin/README.md), and [the Angler](../../design/decisions.md#d-100--the-angler-joins-the-game), in the game. To make a person, start with [make-a-resident](../make-a-resident/SKILL.md), which calls on the [felt and yarn skill](../felt-yarn-character/SKILL.md) for their surface. It keeps their own hair and sizes the twist to it. |
| Button | Felt and wool bird | In the game (D-088). Made in [experiments/felt-button](../../experiments/felt-button/README.md). |
| Wisp | Gauze | Not yet. |
| Flowers | Layered felt petals | The [Botanical Foundry](../botanical-foundry/SKILL.md) has its own proven path. |
| Trees, ground, cottage, furniture and props | Felt foliage, painted wood, shingles, stone, ceramic, brass, quilts | Starting recipes only, in the [material library](../materials/library.json). The first of each kind Serena accepts becomes the one the rest match. |

Loose wool is costly: the axolotl has 34,000 fibres, thinned when she's small on screen. Keep it for companions and for things seen up close. Scenery gets its softness from shape and surface.

## The ledger

[`design/looks.json`](../../design/looks.json) lists each character in the game, the art it has to match, and whether it does: `matches`, `drifted` or `unchecked`. `matches` needs Serena's own words. `game/test/looks.test.js` fails if a companion's model changes and its entry doesn't, so nobody can swap one in without going back to the art. Add an entry when anything new goes in.

## What the first one taught us

- The shaders carried over to PlayCanvas exactly. There was nothing to rebuild.
- "Accepted" on an old build had come to mean "don't touch", and it was protecting models that never matched their sheets.
- Outside the game first was right. The look got settled without the old model or the old rules in the way.
- Open the expression sheet as well as the turnaround. The axolotl went in without the open mouths, wink, frowns and brows on hers, because the game's shared expressions couldn't make them. She got them later the same day, drawn as the bunny's are.
- Budlings and Blooms have their own approved sheets. A bigger Hatchling is a stand-in, not a finished age.

## What the second one taught us

- Measure the sheet first. Taking one unit as half the head's width, and reading every height and width off the turnaround, put the bunny's first shape close enough that later rounds only refined it.
- Draw the face on patches that follow the head. Eighteen numbers make every face on an expression sheet, and any two mix. Give the patches the same bones as the felt, or a squashed pose swallows the eyes.
- Build the body in overlapping pieces, like a sewn toy, so limbs can lift without tearing.
- Read the small panels on the sheet before going into the game: colour pairs, marks, tails and ear patterns. The bunny's gold leaves and coloured front are only there.
- An animal with its own gait has to undo the little bounce the game gives every hatchling (`bones.hops`).
- A Budling can borrow its Hatchling's colours in code. Fingerprint the Budlings before and after a swap.
- A face nobody asks for never shows. Before finishing, check which moments in the game call for each one ([Reasons to show off](../../design/game-design.md#reasons-to-show-off)).
- Half-closed eyes with flat lids look cross. Slope them down and out for sleepy or fond.

## What the third one taught us

- Put the sheet's small colour pairs beside the game's, and measure both. By eye the bear's coat needed twice the tint the sheet gives it. `fresh()` suits pale coats. On a strongly coloured one it goes too far.
- Draw the accepted page and the game at the same angles in one picture before connecting anything. If they match, every later difference is one you made.
- A walk made for a test page is too slow for the garden, where a little one goes from 0.6 to 3.6 metres a second. Work out the longest a paw can reach while it's down, then let speed set the stride, and measure the slip.
- Give each face its reason at the same time as the face. `game/src/core/feelings.js` holds them in one place. Test them by playing the moment, not by asking for the face.
- When the shared studio changes, draw the others before and after and compare the files. They should be identical.

## What the fourth one taught us

- Dye every animal in all four colours and look before going on. A strong coat with almost no blue in it goes pink with a drop of lavender. Easing the dye off was the wrong cure: Serena couldn't see the lavender at all. Dye the coat only as far as the sheet does, and felt in some curls of the pure colour.
- Ask of every couple: can you point to each person's colour without being told where it is? Look at all four animals in the same pair, side by side.
- Where two colours of felt meet, store the distance to the edge in the model and let the wool's height rag the line. Painted edges look printed.
- A tail is one straight chain of bones. Short, curled, swept and tucked in for a nap are all poses of it, so any two can blend.
- Put two Moon marks on at once and look from the front. The petals sat on top of the crescent until a test said so.
- Moves can be cut short in the garden. Ease each one in and out, and test it by interrupting it.
- Any branch that carries on from the live build updates the private game when it's pushed. Run the full suite first.
- **Never make a Claude artifact of a test page.** Serena's iPhone can't open one.
