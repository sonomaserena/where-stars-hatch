# The Gardener, look-dev Round 1

CH-17 in felt and yarn, on a page of its own inside the [look-dev room](../README.md). Built December 26, 2026, for crosswalk task c40301. Nothing here is in the game.

**Serena on the mesh, December 26, 2026:** "I've seen the mesh -- it's fine." Of the finished page, the same day: "The Gardener is approved — she's lovely." What's left before the game is in [the handoff](https://github.com/sonomaserena/where-stars-hatch/blob/main/design/handoff-ch17-gardener.md).

[Beside the sheet](beside-the-sheet.jpg) · [The twelve faces](faces.jpg) · [The eight poses](poses.jpg)

## On the page

Seven faces and the five small ones, eight poses, ten views, day, dusk and night, the player doll to stand beside, and the bare shape. A pose brings its own face until you choose another.

## Measured

- About 365,000 triangles and 36 to 51 draws on an iPhone-sized screen, or 460,000 and 61 with the player beside them. The felt draws fewer fibres from further away.
- 5.2 MB to fetch for the Gardener, besides the page's code.
- Checked in Chromium, on a desktop and as an emulated iPhone 14: no errors, nothing off the edge. **Not yet checked on a real iPhone,** and the frame rate there is unknown. The page shows it in the corner.

## Not as drawn yet

- **The sweater** has soft ribs, not the sheet's braided stitches. The sculpt hasn't got them.
- **The apron** isn't gathered in their left hand yet.
- **Kneeling,** the mittens stop a finger's width above the ground, so there's a little soil under them.
- **Sitting,** the skirt flares over the stone more than it drapes.
- **The trowel, can and seed tray** aren't on the page. The hands have grips ready for them.

## Making it again

From the repository root:

1. `python3 experiments/resident-rigs/gardener_prepare.py`, then `gardener_moves.py` beside it: the bones and moves.
2. `python3 asset-foundry/felt-yarn-character/scripts/make.py experiments/felt-gardener/gardener.json`: the wool.
3. `bash experiments/felt-gardener/finish.sh`: the dots, moons, soles and colours (`print.py`), then the face (`face.py`).
4. `bash experiments/lookdev-room/build.sh`, `node experiments/lookdev-room/gardener/skin.mjs`, and build again.

The colours are matched to the sheet in this page's daylight. The numbers are `parts` and `skin` in `gardener.json`. Step 2 leaves the hair, knitting and cuffs in the tool's own colours, and `viewer/fit.py` has to run once after it, before step 3, for `parts` to land right.
