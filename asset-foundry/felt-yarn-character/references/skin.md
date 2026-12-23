# Felt skin and a sewn face

The last layer. It goes on over a finished character when the game loads them, and changes only the skin, eyes, glints, lashes, smile, open mouth, glasses and pointing hand. Their hair, knitting, clothes, lighting and model file stay as they are.

Serena asked for it on December 22, 2026: the residents "still aren't there yet", "moreso just her skin really", and their eyes and faces shouldn't be "sharp like a drawn marker". The look to reach was the felt axolotl's. On Mrs. Birdsong, the next day: "Yes that is exactly what was missing."

## What it's made of

It's all in `game/src/render/felt-skin.js`. Those numbers are accepted, so a new person changes only their tone.

- **Wool:** 15,000 loose fibres (`FIBRES`) lying every which way over the hatchlings' matted wool, with a soft fringe where the head meets the sky. `K`, 0.42, keeps the wool the same size on a person as on the axolotl.
- **Quiet places:** none on the eyes, shorter ones round the eyes and smile, and fewer over the blush. Hands are cropped closer, so they aren't fluffier than the knitting.
- **Eyes:** brown thread running out from a low middle, darker at a soft uneven rim, with a stitched glint. Never flat black.
- **Smile, lashes and glasses:** twisted thread.
- **Blush and nose:** read from the model's own picture and smoothed until the old fibres in it are gone.
- **After dark:** it dims a little more than a hatchling and stays warm (`DUSK`). Plain dimming turned her hands grey.

## Give it to someone

Finish them first, ending with `make.py CHARACTER.json --act`, which makes the smile a piece of its own. Then, from the repository root:

1. **Their colour.** Put their skin's colour from the sheet in the character file as `"tone": { "skin": [r, g, b] }`, 0 to 255.
2. **A painted face?** If their head arrived with eyes or a smile painted on it, add `"skin": { "plain": true }`. Otherwise the paint comes through as smudges and a moustache. The blush and nose then come from `"blush"` in the character file, so give the nose an entry too.
3. **Match it:** `python3 asset-foundry/felt-yarn-character/scripts/skin.py CHARACTER.json --fit --look OUT.jpg`. It adjusts the tone until their forehead matches the sheet on screen, and saves it. If hair or a hat covers that spot, give it a clear one with `"at": [x, y]` in `"skin"`.
4. **Open the picture.** It shows the sheet, before and after, close up, blinking, laughing, a hand, and the axolotl to stand beside.
5. **Make their file:** the same command without `--fit` or `--look`. It writes `assets/residents/NAME-skin.bin`, so a phone doesn't have to work it out.
6. **In the game,** add the new file and its hash to `RESIDENTS` in `game/build.mjs`, and pass it to `loadResident` as `skin`, with `tone` from the character file. Without `tone` they get Mrs. Birdsong's.
7. **Look again on the hill** in the afternoon, at dusk and at night, then show Serena.

Run step 5 again whenever their model changes. `game/test/felt-skin.test.js` shows how to check that the two still match.

## Look for

- **Hands leaving the cuffs,** or a gap at the hairline, when they move.
- **Dusty dark skin.** Fibres should be a lighter thread of the same dye, never cream or grey. Below about Mrs. Birdsong's brightness the cream fades out by itself, and the eyes, lashes and smile turn a darker brown so they can still be seen.
- **A nose that melts away.** On a plain head it needs its own blush.
- **Wool poking through the eyes or smile** when they laugh.

## What's been tried

- **Mrs. Birdsong:** accepted, on her page and in the game. `skin.py characters/mrs-birdsong.json --prove` remakes her file byte for byte.
- **A test doll in three deeper tones,** the last nearly as dark as his hair ([picture](../../../experiments/felt-birdsong-skin/deep-tones.jpg)). It's a tool test. He isn't a finished character, and Serena hasn't judged it. It's how the painted-face, colour and dusty-fibre faults were found.
- **Not tried:** deep skin in the garden's evening light, a second person in the game, or two people at once on a phone.

## Hats of felt or straw

Knitted hats come from `make.py --act`. For smooth felt or straw, see `experiments/felt-birdsong-skin/hats.py`, which makes them in this same loose wool. It's fitted to Mrs. Birdsong's hair, so it needs changing for anyone else.
