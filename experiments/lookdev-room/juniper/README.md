# Juniper, look-dev Round 1

CH-20 in felt and yarn, on a page of its own inside the [look-dev room](../README.md). Built December 27, 2026, from crosswalk handoff #ynjtkr and the brief in #xok2fw. Nothing here is in the game, and Serena hasn't seen it yet.

[Beside the sheet](beside-the-sheet.jpg) · [The twelve faces](faces.jpg) · [The poses](poses.jpg)

## On the page

The sheet's seven faces and five small or silent ones, nine poses, thirteen views, day, dusk and night, the player doll to stand beside, and bare clay. The basket, twig and rolling apple come with their own poses and have one switch. A pose brings its own face until you choose another.

## Measured

- 312,152 triangles in Juniper's own file, by `weigh.py`. The page draws about 355,000 from a normal distance and up to 395,000 close in, in 25 to 47 draws, or 463,000 and 61 with the player beside them.
- 5.2 MB to fetch for Juniper, 0.5 MB for the props and 0.9 MB for the skin, besides the page's code.
- Movements: no hand passes into the head or body except where it's meant to (the pencil search in the hair, the pocket check). Feet stay on the ground within 0.014.
- Checked in Chromium on a desktop and as an emulated iPhone 13: no errors, nothing off the edge. **Not checked on a real iPhone,** and the frame rate there is unknown. The page shows it in the corner.

## Not as drawn yet

- **The hands were rebuilt.** The sculpt had five webbed fingers and a thumb on each hand. The sheet has four and a thumb, so `juniper_prepare.py` made four separate fingers.
- **The sweater's knit** is dyed into the wool, so it reads as stitches but isn't raised.
- **The knee patches** crease heavily in the crouch and the lunge.
- **In the crouch,** some neck shows above the collar, and the right hand stops about 0.01 short of the basket's rim.
- **The rolling apple's lunge** stands on the ochre boot. The sheet stands on the sage one.
- **The hair** keeps the sculpt's own curls, which are thicker than the drawn ones.

## Making it again

From the repository root:

1. `python3 experiments/resident-rigs/juniper_prepare.py`, then `juniper_moves.py` and `juniper_props.py` beside it: the hands, bones, moves and props.
2. `python3 asset-foundry/felt-yarn-character/scripts/make.py experiments/felt-juniper/juniper.json`: the wool.
3. `bash experiments/felt-juniper/finish.sh`: the latest moves (`clips.py`), the dyes and knit (`print.py`), then the face (`face.py`). After a change to the moves alone, start here.
4. `bash experiments/lookdev-room/build.sh`, `node experiments/lookdev-room/juniper/skin.mjs`, and build again.

The colours in `juniper.json` (`parts` and `skin`) were matched to the sheet by eye in this page's daylight. `viewer/fit.py` was not run, because Python's Playwright wasn't installed. If it's run after step 2, `parts` will need matching again.
