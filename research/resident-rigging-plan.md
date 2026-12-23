# How the residents get their bodies

**Status:** Proposed, December 23, 2026. Waiting for Serena's four decisions below. Nothing here has been built or bought. Claude and Gemini worked it out over two rounds on crosswalk, starting from her NPC rigging brainstorm. Gemini can't open the repository, so Claude checked every claim about the files.

## The plan in short

Everyone shares the doll's skeleton and nobody shares a body. Each resident is sculpted from their own approved sheet, and the sixteen bones are moved to fit them, as they were for Mrs. Birdsong. Coats and aprons are made as separate pieces, so legs can move underneath. One kit of poseable hands is fitted to everybody.

That covers the eleven people still to make. Mrs. Birdsong and Button are done. Wisp floats and has no legs, so they need a plan of their own.

## What only Serena can decide

| | Decision | Recommendation | If she says nothing |
| --- | --- | --- | --- |
| 1 | Take a speed reading on her phone | Yes, before anyone else is made. The steps are [below](#the-speed-reading). | The fitting tool can go ahead. No new resident goes into the game. |
| 2 | Whether the Angler gets their own body at step 04S of the [rollout](../design/visual-rollout.md), which now only gives them new skin while the test doll still plays them | Yes. Otherwise the stand-in gets finished and then thrown away. | 04S stays as written |
| 3 | Meshy credits | Approve 20 for the Angler's body when we reach it, and look at the rest after that | Nothing is spent |
| 4 | Whether Mrs. Birdsong's fuzz and short wool may thin out when she's far away. This touches the look she locked. | Only if the speed reading is poor, and only after she has seen it side by side | Her look stays exactly as it is |

**What the credits come to.** Serena has 785. A plain sculpt costs 20, so eleven bodies are about 220. Two or three heavy coats would add 40 to 60. Retakes aren't counted.

## The order

1. **Speed reading.** Mrs. Birdsong first, then with Button and a hatchling beside her. Set a limit for how much one person may draw, wool included.
2. **The fitting tool.** The code that fitted Mrs. Birdsong's bones is written around her measurements (`experiments/felt-mrs-birdsong/build_model.py`). Turn it into a tool that takes any sculpt and a short list of joint positions. Prove it on her original sculpt and leave her finished model alone.
3. **Hands and grips.** One mitten with a thumb bone and a fingers bone, which can open, curl and hold. Pointing stays a separate piece, as Mrs. Birdsong's is. Each hand has a marked spot where things are held. Nettle's are knitted mittens.
4. **The Angler.** First full run, and the first open garment. They sit most of the day in an open cardigan, and an earlier Angler's went wrong in that pose, with pointed flaps at the hem and a broken-looking chest.
5. **The Gardener.** Kneeling in a long apron. In [their approved clip](../design/animation-references/README.md) the left hand gathers the cloth before the knee goes down, so try that before anything cleverer.
6. **Bramble.** The broadest build and the deepest elbow, about 100 degrees with the wood at one ear. The apron reuses what the Gardener taught us. The bones are already listed in [Bramble's moving parts](../assets/bramble/moving-parts.md).
7. **Everyone else, by what they wear.**

| Resident | Made separately from the body | Where it likely comes from |
| --- | --- | --- |
| Mallow | Apron | Blender, from the Gardener's |
| Juniper | Nothing large. The overalls are fitted. | |
| Clover | Satchel. They also need a child's proportions and their own run. | Blender |
| The Cartographer | Scarf and map tube. The braid stays with the hair, on its own bones. | Blender |
| Peregrine | Open patchwork coat and scarf | Blender first, Meshy if it looks flat |
| Fern | Wide cap and cable-knit poncho | Cap in Blender. The poncho is undecided. |
| The Mothkeeper | Long coat with wide sleeves | Probably Meshy |
| Nettle | Heavy buttoned coat and earmuffs | Coat probably Meshy, earmuffs Blender |

**A caution about knitting.** Gemini suggested making scarves and ponchos in Blender for nothing. That suits plain felt and canvas. The yarn finish needs stitches that are really modelled, or knitting comes out as brushed felt, so Fern's poncho and any knitted scarf need a small trial first.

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
- **Serena's own words:** she has played with Mrs. Birdsong on her phone and reported no slowness there. Nobody has timed it.
- **Judged by eye:** who needs which separate pieces, and where they should come from.
- **Not tested:** the fitting tool on anyone else, separate garments with the felt and yarn finish, and the hand kit.
