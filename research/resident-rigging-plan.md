# How the residents get their bodies

**Status:** Approved by Serena, December 23, 2026, and under way since that afternoon. **Six people have a first sculpt** ([side by side with the art](../experiments/resident-sculpts/six-sculpts.jpg)), waiting for Serena's eye. **The Angler is in the private game and accepted** ([D-100](../design/decisions.md#d-100--the-angler-joins-the-game)): “he's perfect, you did well.” How he was made is now [a skill](../asset-foundry/make-a-resident/SKILL.md), and everyone else follows it. Next is Mrs. Birdsong's new sculpt. The people not sculpted yet come up when Serena says so ([D-103](../design/decisions.md#d-103--mrs-birdsong-and-the-player-made-again-and-the-little-one-goes-in-too)). Claude and Gemini worked it out over two rounds on crosswalk, starting from her NPC rigging brainstorm. Gemini can't open the repository, so Claude checked every claim about the files.

## The plan in short

Everyone shares the doll's skeleton and nobody shares a body. Each resident is sculpted from their own approved sheet, and the sixteen bones are moved to fit them, as they were for Mrs. Birdsong. Coats and aprons are made as separate pieces, so legs can move underneath. One kit of poseable hands is fitted to everybody.

That covers the eleven people still to make. Mrs. Birdsong and Button are done. Wisp floats and has no legs, so they need a plan of their own.

## What Serena decided

December 23, 2026:

1. **Speed reading on her phone:** yes. The steps are [below](#the-speed-reading).
2. **The Angler gets their own body** at step 04S of the [rollout](../design/visual-rollout.md), instead of new skin on the test doll that plays them now: yes.
3. **Meshy:** use it freely. Her subscription ends on December 28. "we need to go all out using Meshy to not waste the credits", and "no more Meshy restrictions". This replaces asking her before each Meshy generation. It covers the credits she already has (785 that day). It doesn't cover buying more or renewing.
4. **Mrs. Birdsong's wool:** she causes "a very slight lag when I approach her in game so whatever you need to do is fine as long as she doesn't look messed up since we finally moved to a texture I like on her skin". Her numbers may change to fix the lag. How she looks may not, her skin least of all. Compare her side by side with the accepted version before it goes in.

Recorded as [D-098](../design/decisions.md#d-098--the-residents-own-bodies-and-meshy-while-it-lasts). She then set the order: the people she has filmed first. The other six wait for her clips until December 27, and anyone still unfilmed is then sculpted from their sheet. (D-113 has since dropped both dates, in this paragraph and in point 3.)

## What to make with Meshy

**One resident at a time** (Serena, December 25, 2026, [D-132](../design/decisions.md#d-132--one-neighbour-at-a-time-and-the-gardener-is-next)). The spending list below was written for making everyone's pieces at once. Now make only what the resident in hand needs.

**No deadline any more.** Serena moved to Premium on December 24 ([D-113](../design/decisions.md#d-113--meshy-carries-on-with-premium)). Credits and prices are in [Meshy](meshy.md).

- **Check the balance first.** Whatever is being worked on now may be spending from it too.
- **Pictures before sculpts.** Part the legs in the picture, with a wider gap than looks necessary. Meshy's t-pose setting opens the arms by itself; its a-pose setting doesn't open them enough. Then slice every sculpt, because fused legs look separate from the front. [How it's done](../experiments/resident-sculpts/README.md).
- **Spend in this order,** at 20 credits for a plain sculpt:
  1. Bodies for all eleven people, about 220.
  2. Coats, cardigans, aprons and ponchos as their own pieces, about 160 for eight. Real sculpted stitches also settle the worry about knitting [below](#the-order).
  3. The hand kit, Wisp, and new knitted hats for Mrs. Birdsong (step 04R), about 80.
  4. Things they hold and carry: the satchel, map tube, instrument, basket, lantern and tray.
  5. Second tries at anything that came out wrong. Keep about 150 back for these until the bodies are all good.
- **Download every model and put it in the repository the day it's made,** with its task record.
- **A sculpt is raw material.** Making all of them now doesn't change the order they're finished in, and nobody goes into the game until Serena accepts them.

## The order

**Who's next is Serena's order** ([D-132](../design/decisions.md#d-132--one-neighbour-at-a-time-and-the-gardener-is-next)): the Gardener, then Juniper, ahead of Bramble in the list below.

1. **Speed reading, and Mrs. Birdsong's lag.** Read her alone, then with Button and a hatchling beside her. Find out which kind of lag it is before changing anything. One hitch as she comes into view points to the phone getting her ready, so prepare her earlier. Slowness the whole time she's close points to too much wool. Thinning her at a distance wouldn't cure either one by itself. Then set a limit for how much one person may draw, wool included.
2. **The fitting tool.** The code that fitted Mrs. Birdsong's bones is written around her measurements (`experiments/felt-mrs-birdsong/build_model.py`). Turn it into a tool that takes any sculpt and a short list of joint positions. Prove it on her original sculpt and leave her finished model alone.
3. **Hands and grips.** One mitten with a thumb bone and a fingers bone, which can open, curl and hold. Pointing stays a separate piece, as Mrs. Birdsong's is. Each hand has a marked spot where things are held. Nettle's are knitted mittens.
4. **The Angler.** First full run, and the first open garment. They sit most of the day in an open cardigan, and an earlier Angler's went wrong in that pose, with pointed flaps at the hem and a broken-looking chest.
5. **The Gardener.** Kneeling in a long apron. In [their approved clip](../design/animation-references/README.md) the left hand gathers the cloth before the knee goes down, so try that before anything cleverer.
6. **Bramble.** The broadest build and the deepest elbow, about 100 degrees with the wood at one ear. The apron reuses what the Gardener taught us. The bones are already listed in [Bramble's moving parts](../assets/bramble/moving-parts.md).
7. **Everyone else, by what they wear.**

| Resident | Made separately from the body | Where it likely comes from |
| --- | --- | --- |
| Mallow | Apron | The Gardener's, refitted, or Meshy |
| Juniper | Nothing large. The overalls are fitted. | |
| Clover | Satchel. They also need a child's proportions and their own run. | Meshy |
| The Cartographer | Scarf and map tube. The braid stays with the hair, on its own bones. | Meshy |
| Peregrine | Open patchwork coat and scarf | Meshy |
| Fern | Wide cap and cable-knit poncho | Meshy |
| The Mothkeeper | Long coat with wide sleeves | Meshy |
| Nettle | Heavy buttoned coat and earmuffs | Meshy |

**About knitting.** The yarn finish needs stitches that are really modelled, or knitting comes out as brushed felt. So knitted pieces, Fern's poncho most of all, should come from Meshy. Plain felt and canvas can be made in Blender at any time.

## Rules for every resident

- **Fused or separate?** If it never comes off and moves with the body, it's part of the body. If it swings, it stays in the same file as its own piece on its own bone. If it's held, put down or changes with the season, it's a separate object.
- **Sleeves are never fused** to an apron or body they rest against.
- **Share the plain movements:** standing, walking, waving, sitting and jogging. Anything that belongs to one person, or puts a hand on something, is fitted to them.
- **Things held in two hands** are placed first, and the arms are brought to them. Mrs. Birdsong's knitting already works this way.
- **Extra bones before corrective shapes.** On a finished resident, a corrective shape would have to carry the cloth, fuzz, loose wool and stitching together.
- **No full set of animator's controls** in Blender unless we end up animating many seated or prop scenes by hand.

## How we'll know it works

The distances are starting points chosen by judgment, on a doll about 1.9 units tall.

**The fitting tool, on Mrs. Birdsong's original sculpt**
- The same sixteen bones, in the same order and at the same resting angles, with every joint within 0.01 of her accepted model.
- Her five movements look no worse than they do now, side by side.
- A deep kneel, a 100-degree elbow and raised arms are tried and photographed for information. She was never built for them, so they can't fail the tool.

**Each resident**
- They match their approved sheet, and Serena says so.
- The surface of the hand stays within 0.02 of what it's holding through the whole movement, without sinking in.
- No leg comes through a coat or apron when they walk, sit or do their own hardest pose, from the front, side and back.
- Everything they draw, wool included, is under the limit from step 1.

## The speed reading

The game already times itself. This gives a rough first answer today:

1. Open the private game and tap **Test room**. Under **Start**, choose **Up the hill with Mrs. Birdsong**, then **Play this**.
2. Stand close to her for about a minute.
3. Open the menu, tap **Results and questions**, then **Copy results**, and paste it to Claude. The **Free play** line is the one that matters.

That line includes the first moments of loading, so it will look a little worse than the truth. The menu's 30-second test heads for the dock first and isn't aimed at her. If the rough answer is close, Claude should add a short test that stands beside her.

## What we know, and how

- **Counted from the files, not measured on a phone:** Mrs. Birdsong draws about 380,000 triangles up close, and 428,000 to 440,000 in a hat. Her sculpt is about 120,000 of that. Most of the rest is fuzz, short wool and loose fibres. Only the skin and hat fibres thin out with distance.
- **Read in the files:** she has the doll's sixteen bones and resting angles, with the joints moved, and plays the doll's five clips. Her upper arms are nearly 40% longer than the doll's.
- **From CharacterForge's records:** an earlier Angler passed all 23 poses and still missed the fishing rod by 14 to 17 cm. In the game today the rod is placed near the Angler's lap and isn't tied to a hand.
- **Serena's own words:** there's a very slight lag when she walks up to Mrs. Birdsong. Nobody has timed it yet, and the cause isn't known.
- **Judged by eye:** who needs which separate pieces, and where they should come from.
- **Not tested:** the fitting tool on anyone else, separate garments with the felt and yarn finish, and the hand kit.
