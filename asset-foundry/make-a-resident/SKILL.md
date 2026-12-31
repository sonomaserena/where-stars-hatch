---
name: make-a-resident
description: "Make a Where Stars Hatch person from their approved sheet the way the Angler was made: a sculpt of their own, then bones, then their own movements, then felt and yarn, then the garden. Use when asked to make, sculpt, mesh, rebuild, rig or animate a resident (Clover, the Gardener, Bramble and the rest) or the playable character, to turn a character sheet into a Meshy model, to get someone's mesh ready before their clips when Serena asks for it, or to carry a finished sculpt on to bones and movement. The first half, the sculpt, stands alone. Not for hatchlings, Button or other animals, flowers, scenery, or drawing concept sheets."
license: Founder-owned; all rights reserved
metadata:
  version: "0.1.0"
---

# Make a resident

This is how the Angler was made. Serena, after playing with him: "he's perfect, you did well." Mrs. Birdsong took far longer and never came out as well, because she was made in the other order. Her surface was settled first, then movements, a finger, a cuff, a face and hats were added to a body that hadn't been made for any of them.

So the order is the method: **body, bones, movements, felt, garden.** Each step is finished and checked before the next, because every later step hides the mistakes of the one before. Felt covers a fused sleeve beautifully until the arm lifts.

It fills in step 3 of the [Folkcraft Flow](../folkcraft-flow/SKILL.md) for people. [Felt and yarn](../felt-yarn-character/SKILL.md) does the surface. Where everyone stands is in [the resident plan](../../research/resident-rigging-plan.md).

| | Needs | Ends with |
| --- | --- | --- |
| **First half** | The approved sheet | Closed pieces that can move apart, in `assets/NAME/joined/` |
| **Second half** | The first half, and their clips | A person in the garden |

**No clips yet? Wait for Serena's word, even for the sculpt.** She wants people filmed before they're sculpted. Clover, Peregrine, Fern, Nettle, the Cartographer and Wisp come up when she says so. The old December 27 cutoff is gone, because Meshy carries on (D-113). When someone is sculpted without clips, do the first half and stop. Don't guess at their movements. Serena says when clips are ready, so don't ask or keep checking.

## First half: the body

### 1. Read the sheet for what has to come apart

Before making anything, list:

- **What makes them themselves:** five or six things from the turnaround.
- **What moves, and what it touches.** Read their hardest pose from the clip, or from the sheet and [the resident plan](../../research/resident-rigging-plan.md) if there's no clip. The Angler's was sitting for hours in an open cardigan with a rod in his hand.
- **What's fused and what's separate.** If it never comes off and moves with the body, it's part of the body. If it swings, it's its own piece. If it's held, put down or seasonal, it's its own object.
- **Where the views disagree.** Drawn turnarounds often do. The Gardener had curls on the crown from the side and cloth from the back. Check whether Serena has already answered, and ask her if she hasn't.

### 2. Sculpt it

Follow [references/sculpting.md](references/sculpting.md) for the pictures, the Meshy settings and the prices. Three things decide whether a sculpt is usable:

- **Part the legs in the picture,** wider than looks necessary.
- **Ask for `t-pose`.** `a-pose` left the Angler's sleeves joined to his sides.
- **No texture.** Colour comes later, from the sheet.

### 3. Slice it before you believe it

`gaps.py` cuts the sculpt at twelve heights and counts the outlines. The Angler's first sculpt looked right from every side and was solid from the ankles up. Read the slices first and the picture second. Two legs should be two outlines all the way to the crotch, and arms clear of the body.

Then compare it with the sheet at the same size: silhouette, hair, nose, number of buttons, hem.

### 4. Finish it by hand

Fix what's wrong with a script that starts from the untouched sculpt, as `join_*.py` does in [experiments/resident-sculpts](../../experiments/resident-sculpts/README.md). Common jobs:

- **Hollow the garment they already have on.** It hangs the way the sheet draws it. The Angler's cardigan was cut from the solid sculpt, and the separate one that had been bought for the job was never used.
- **Put a good head on a good body,** with a hidden neck inside the collar.
- **Close every piece,** and give trousers a proper seat where the coat used to be.
- **Make thin or simple things by hand.** Rods, pencils and rolling pins come out better that way.

Slice every join. The Gardener's apron looked finished while it was still solid, and an automatic hole-closer once called a tool roll mended after eating most of it.

**Never reshape hair, and never thin it with the cloth.** Plain cloth can be thinned here. Hair and straw are copied across untouched.

### The first half is done when

- Every piece is closed, and nothing that has to move is joined to anything else.
- It has been drawn beside the sheet from the front, side and back, and what still differs is written down.
- The original sculpt, the joined model and the script are all in the repository, with credits spent and anything that failed in `assets/NAME/asset-record.json`.
- Serena has seen the picture. She's judging the shape, so tell her it has no colour, wool or face yet.

## Second half: the person

[references/bones-and-movements.md](references/bones-and-movements.md) has the tools and measurements for steps 5 and 6.

### 5. Fit the bones

`rig.py` fits the sixteen shared resident deform bones to the sculpt, so standing, walking, waving, sitting and jogging work at once. Then add only the bones this person's own movements need, such as fingers, thumbs, coat panels or ribbons. Keep the sixteen in their order; the approved playable doll's own 22-joint live rig and outfit bind space remain separate. Follow [D-194 reusable rigs and placed contacts](../../research/animation-workshop.md#reusable-rigs-placed-contacts-and-clip-sources-d-194); a Meshy fitted-rig draft is a candidate starting point, never a replacement for the shared rig. Verify rest-pose offsets and weight transfer, and bake any targeted authoring IK before export.

### 6. Make their movements

Take them from the clips and work them out frame by frame. **Place the thing being touched first, then bring the hand to it.** An earlier Angler passed all 23 poses and still missed the rod by 14 to 17 cm, because nobody had measured the hand against it.

Measure every contact through the whole movement, not at one good frame: hand on prop, feet on ground, seat on bench, legs inside the coat.

### 7. Give them their surface, last

Write their character file and follow [felt-yarn-character](../felt-yarn-character/SKILL.md) all the way through its skin and face. Two things the Angler taught:

- **Name the parts by the sculpt's own creases,** not by boxes. `angler_colours.py` lets each material spread until it meets a fold.
- **Dark curls and pale straw need their own glow and hollow.** Mrs. Birdsong's cream glow turned his curls dusty. Use `looks` in the character file, and leave the shared numbers alone.

Look at them moving in felt, beside the sheet. Then show Serena the pictures and tell her every difference you can see. Go on when she likes them.

### 8. Bring them into the garden

[In the game](../felt-yarn-character/references/in-the-game.md) has the wiring. For a new person, also:

- **Fit the place to the clip.** The Angler's bench was facing the wrong way for his scoot, so the bench was turned round. If a clip travels, the game has to move them along exactly the same curve, or their feet slide. `game/src/core/angler.js` does this, and a test holds it.
- **Don't make the front door wait for them.** Load them once there's a picture on the screen, or when the player heads their way, and call `warm()`.
- **They look at you when you speak,** even in the middle of doing something. The Angler ignored anyone who spoke while he was lifting his rod, until a test caught it.
- **They look at you when you come near,** and their name shows once (D-102). This part isn't built for anyone yet.
- **A Look Closer page.** Quote the story volumes. Keep back anything they only tell you later.
- **Everything they can do goes in the Test room** (D-073). `scripts/picture_in_game.py` photographs Mrs. Birdsong there, and is easily pointed at someone else.
- **What players read** says "they", except for the Birdsongs and Button (D-102).

Then the ledger, the asset record, and Serena's play test on her phone. They're finished when she says so. Write down her words and the date.

## Weight

Count everything they draw: sculpt, fuzz, short wool and loose fibres (`scripts/weigh.py`). The Angler is about 336,000 triangles, and that's the most anyone should be until a phone reading says otherwise. Triangle counts tell you what to suspect. Only Serena's phone tells you whether it lags.

## Special cases

- **Mrs. Birdsong** is done, and her second body is in the game (D-103). Her character file is `experiments/felt-birdsong-r02/mrs-birdsong-r02.json`. When someone replaces a body Serena already loves, build the new one beside the old, offer both in the Test room, and switch only on her word.
- **Clover** has a child's proportions, so the doll's joints are a poor first guess. Measure them all from the sheet.
- **Wisp** floats and has no legs. The first half works. The second half needs its own plan.
- **The playable character** gets a new body from CH-10 and goes through every step (D-148). Read [references/the-player.md](references/the-player.md) first.

## What's proven and what isn't

The whole path has been walked twice, by the Angler and by Mrs. Birdsong's second body. The first half has also been done for Juniper, the Mothkeeper and the Gardener, and nobody has moved those three yet. Clothes that change, long aprons, kneeling and children are untried. When something here turns out wrong, fix it here, and say who taught you.
