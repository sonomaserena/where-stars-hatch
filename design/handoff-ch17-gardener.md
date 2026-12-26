# CH-17 The Gardener: from the look-dev room to the garden

For the next session. Written December 26, 2026 by the session that made them. Serena approved the finished look that day: "The Gardener is approved — she's lovely" ([D-146](decisions.md#d-146--the-gardener-is-approved)).

**The goal:** the approved Gardener living at the Moon Garden in the private game, tried by Serena on her phone. Planting itself is a separate row, 6.4 in the build plan. Ask her if she wants it in the same go.

## Before anything

- **Their files are only on `lookdev-pbr`** (`f3a746da` or later), not on `main`. A whole merge conflicted in `design/build-plan.md`, `governance/branches.md` and `experiments/lookdev-room/cottage-in-room.js`. Bring over just theirs: `git checkout origin/lookdev-pbr -- assets/gardener experiments/felt-gardener experiments/resident-rigs/gardener-print.json experiments/resident-rigs/gardener.json experiments/resident-rigs/gardener_colours.py experiments/resident-rigs/gardener_moves.py experiments/resident-rigs/gardener_prepare.py`. The page's code, with the faces and views, stays on that branch in `experiments/lookdev-room/gardener/`.
- **A push to `main` that touches `game/` or `assets/residents/` redeploys Serena's game.** Work somewhere else until they're ready.
- **Check that GitHub is publishing again.** On December 26, 2026 at 19:59 UTC it refused to start a deploy: "your account is locked due to a billing issue". Only Serena can clear that. Until she does, nothing pushed reaches the game or the look-dev room. Pushes themselves still work.
- **Read** [Make a resident](../asset-foundry/make-a-resident/SKILL.md) from step 6, [In the game](../asset-foundry/felt-yarn-character/references/in-the-game.md), and the Gardener's six clips in [the motion references](animation-references/README.md#ch-17-the-gardener--motion-study-six-takes).
- **The survey's conclusions were partly wrong.** [Its first section](site-survey-ch17-gardener.md) says which.

## What's already made

| | |
| --- | --- |
| The finished model | `experiments/felt-gardener/gardener.glb`, 4.6 MB, with `gardener-skin.bin` beside it |
| Bones and moves | 33 bones, the doll's 16 and 17 of their own. Eight clips that all loop: Idle, Open, Walk, Kneel, Consider, Angle, Cuff, Rest |
| Faces | Seven from the sheet and five small ones, `faces.js` in the page's folder |
| How to remake it | [The page's README](https://github.com/sonomaserena/where-stars-hatch/blob/lookdev-pbr/experiments/lookdev-room/gardener/README.md) |
| The page | https://wsh-lookdev-room.neptune-archives.workers.dev/gardener/, behind the room's lock |

Don't rebuild from `joined-r01.glb`. It's the raw sculpt. The working one is `joined-r02`, and the bones, felt and face were made on that. Serena accepted the shape: "I've seen the mesh -- it's fine."

## What's left

**1. Weight: measure first.** Serena's request says to thin them to the resident budget. That came from the survey, and by the project's own limit they already fit. `weigh.py` counts 311,341 triangles for the Gardener, 335,877 for the Angler and 301,957 for Mrs. Birdsong. The limit is about 336,000 ([Weight](../asset-foundry/make-a-resident/SKILL.md#weight)). Skin fibres come on top for all three.

What nobody knows is how the garden runs with them in it. The Moon Garden and cottage from the meadow are about 142,000, so expect roughly 450,000 or more in that view. Get a phone reading before cutting anything. If it's slow, lower loose fibres and fuzz first (69,120 and 38,435 triangles), and use a lighter copy from further away. Leave the close-up look as approved. Never thin the hair.

**2. Two poses that don't fit the real garden.** These are sums from `game/src/core/moonGarden.js` and the clips, and haven't been tried.

- **Kneeling.** The clip pats soil at ground level, 0.37 m ahead. At a kneel spot, 2.43 m out, that puts the hands inside the stones, which reach 2.15 m and stand 0.4 m high. The soil is 0.34 m up, and the plants are 1.14 m away. They need a kneel that leans over the rim, or a different spot. Test the reach before choosing.
- **Resting.** The clip was made for a ledge 0.27 m high. On the bench the feet come down only about 0.17 m below the seat, so they'd sink into the soil. There's also no way up onto the bench for them yet. `wayUp` in the same file is the player's.

The poses live in `gardener_moves.py`. [In the game](../asset-foundry/felt-yarn-character/references/in-the-game.md) says how to swap clips without baking the wool again.

**3. Movements still to make.** Getting down and up again, sitting down, a greeting, and watering. In their clip the left hand gathers the apron, then the right knee goes down, then the left. The apron swings on eight bones but no hand holds it yet.

**4. Putting them in the game.** The Angler is the pattern to copy.

- Copy the model and skin to `assets/residents/`, and add both hashes to `RESIDENTS` in `game/build.mjs`. `loadResident` in `game/src/render/playcanvas.js` does the rest. Give it `looks` from `experiments/felt-gardener/gardener.json`, or the dark curls go dusty.
- **Four face shapes will be ignored:** `frown`, `smirk`, `grin` and the resting eyes. `game/src/render/acting.js` doesn't know them. Without them "That shouldn't work", "I rather like it", "A good colour", Delight, Doubt and A Quiet Rest won't look as approved. The page's names for brows and looking down differ from the game's too (`sewnFace` in `faces.js` shows the match). Teach it, and test that Mrs. Birdsong and the Angler don't change.
- **The deepening blush** is a patch inside the look-dev page (`uRose` in its `main.js`). The game doesn't have it.
- Add them to `design/looks.json` with Serena's words. A test fails otherwise.
- Load them after the first picture, and call `warm()`. They look up when you come near, their name shows once, and they get a Look Closer page and a place in the Test room.
- Players read "they" for the Gardener (D-102), though Serena says "she" in conversation.
- Don't crowd the cottage side of the garden. Serena finds it a little close already and chose not to move it.

**5. The trowel, can and seed tray.** They exist as shapes only, with no colour, no felt and no size settled. Nothing has been held.

| | File | Triangles |
| --- | --- | --- |
| Trowel | `assets/gardener/props/CH-17-trowel-r01.glb` | 15,848 |
| Watering can | `assets/gardener/meshy/01a2a3a0-7a9f/model.glb` | 60,000, far too many for a prop |
| Seed tray | `assets/gardener/meshy/01a2a3ad-c104/model.glb` | 20,298 |

`Grip.L` and `Grip.R` are in the rig. Place the prop first, then bring the hand to it, and measure through the whole movement. The can goes in the right hand.

**6. Serena's phone.** Add `?fps` to the game's address, and ask her for the number standing at the Moon Garden with the Gardener in view. The look-dev page shows its own in the corner. No number from her phone has been recorded for either. Cloud Chromium draws in software at 1 or 2 frames a second and says nothing about hers.

## Approved as they are

Soft ribs on the sweater where the sheet has braided stitches. Curls on the back of the head where the turnaround's back view has cloth, which is Serena's own choice (December 23). She'd been told about the sweater and the missing props before she approved.

## Traps

- In the cloud shell, builds fail to find `esbuild` unless you run them as `env -u NODE_PATH bash build.sh`.
- Running `make.py` again resets the hair, knitting and cuffs to the tool's colours. The approved ones are under `parts` in `gardener.json`.
- After changing the model, bake the skin again, or the fibres won't sit on it.
- The sculpted eyes, brows and smile were smoothed away on purpose in `r02`, so the sewn ones can move.
