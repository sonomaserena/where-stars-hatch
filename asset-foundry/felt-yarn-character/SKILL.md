---
name: felt-yarn-character
description: Give a Where Stars Hatch resident or the playable character the look Serena approved on Mrs. Birdsong, with soft spun yarn, loose felted wool for skin and a face that looks sewn. Goes from a rigged Meshy model to small phone-ready files in the game. Use when asked to texture, retexture, bake or finish a human character in felt and yarn, to give someone "Mrs. Birdsong's look", to make a person's skin, eyes or face look handmade like the hatchlings', to match a character's colours to their sheet, to shrink a character for the phone, or to put one in the game. Not for hatchlings and other plush animals (they have their own shaders), flowers, props, or drawing concept sheets.
license: Founder-owned; all rights reserved
metadata:
  version: "0.2.0"
---

# Felt and yarn characters

Mrs. Birdsong's surface, packed so the next person can have it. Serena approved it on December 22, 2026: "looks amazing now — do not change any of her texture or lighting numbers". The next day she accepted the felt skin and sewn face that go on over it: "Yes that is exactly what was missing."

It's done in two layers. First the yarn, clothes and shape of the face, which are baked into the model. Then the skin and face, which the game lays on top.

This is step 3 of the Folkcraft Flow (`asset-foundry/folkcraft-flow/SKILL.md`), so do its first two steps before this. The files live in `sonomaserena/where-stars-hatch`, under `asset-foundry/felt-yarn-character/`. If you can't reach that repository, say so and stop. You can't do this from memory.

## Two rules that don't bend

1. **The surface numbers are locked.** They live in `game/src/render/felt-yarn.js` and `scripts/fiber_pass.py`, and [references/numbers.md](references/numbers.md) says what each one is for. A new character changes their character file, never these. If a look needs a different number, show Serena first. The skin's numbers, in `game/src/render/felt-skin.js`, are accepted too.
2. **Never reshape hair.** Strands stay exactly as thick as they arrived from Meshy. Don't inflate, carve, smooth, remesh or displace them, even to make the yarn read better. The twist is sized to the strand, not the other way round. Two checks enforce this, and you mustn't loosen them: the build stops if any point moved, and thinning a heavy model stops if a strand changes by more than 3%.

Mrs. Birdsong is the one exception, and she stays as she is. Before this rule, an early step deepened her grooves, which left her hair about 4% thicker than Meshy made it and her sweater stitches about 17%. Don't copy that step (`carve` in `experiments/felt-mrs-birdsong/build_model.py`).

## Before you start

- **A rigged model** on the doll's bones, 1.5 to 2.4 units tall, with a bone called `Head`. Set how tall they stand in the game, not here.
- **Stitches and strands that are really modelled.** The twist follows the shape. A smooth sweater with knitting only painted on comes out as brushed felt.
- **The approved sheet**, for the colours.
- **Tools:** Blender 4.3.2, Node, and Python with numpy, scipy, opencv-python, xatlas, numba, trimesh, embreex, pillow and playwright. Run `npm install` in `scripts/`, and `npm ci` in `game/`.

## Make one

Run these from the repository root.

1. **Write their character file** in `characters/`, starting from the example in [references/character-file.md](references/character-file.md). It says which part is which cloth, and the colours from the sheet.
2. **Build:** `python3 asset-foundry/felt-yarn-character/scripts/make.py characters/NAME.json`, with the file's full path. It takes about five minutes. Read what it prints about strands. "0.51 times the tuned size" means their strands are about half as thick as hers, and the twist was halved to fit.
3. **Match the colours:** `python3 asset-foundry/felt-yarn-character/viewer/fit.py` with the same path. Always do this. The game's tone curve turned a brown skin brick red until it was matched.
4. **Look:** `python3 asset-foundry/felt-yarn-character/viewer/shot.py` with the path and a folder. It makes `look.jpg` beside the sheet, `near.jpg` and `blink.jpg`. Open all three.
5. **Fix what you see** in the character file and go again. Check the list below.
6. **Give them their skin and face.** Run `make.py` again with `--act`, then follow [references/skin.md](references/skin.md). Don't skip this or show her the character without it. Skin from the bake alone is what she said wasn't there yet.
7. **Show Serena** on her phone. `viewer/assemble.py` lays out a page without the new skin, so start from the one in `experiments/felt-birdsong-skin/`, which has it. Netlify's login has kept her out before, so ask whether she'd like the page open or locked.
8. **When she loves it, lock it.** Add `"locked"` with her words and the date. From then on `make.py` refuses to overwrite them, and `--prove` shows the tools still make them exactly.

## Look for

- **Strands:** the same silhouette as the Meshy model. Fine strands have a fine twist and thick ones a broad twist.
- **Carved wood:** hard dark lines mean the relief is too strong. **Clay:** no fibres at all means the character file missed that part.
- **Hollows:** warm brown or plum, never grey or black.
- **Skin and face:** the list in [references/skin.md](references/skin.md#look-for).
- **Deep skin and dark hair:** rich, never dusty. The pale fibres and the glow dim themselves and take the cloth's own colour on anything dark. Check it anyway, as `design/doll-skin.md` asks.
- **The back of the head:** as bright as the front.
- **The blink:** eyes, glints and lashes close together, and the lashes sweep down.

## Let them act

For expressions, a raised finger or a cuff that turns back, run `make.py CHARACTER.json --act` on a finished character. It adds pieces and redraws nothing, so it's allowed on a locked one. See [references/in-the-game.md](references/in-the-game.md#give-them-a-face-that-can-act).

## Put one in the game

Read [references/in-the-game.md](references/in-the-game.md). `game/src/render/felt-yarn.js` holds the materials, the warm shadows, the back light and the blink. The test page runs the same file, so what Serena approved is what the game draws.

## What it can't do yet

- **Faces painted on the skin** go soft, because colour is read at the model's points. Give eyes, brows and smile in the character file so they're made as pieces, and set `"plain": true` for the skin so the paint is left out.
- **Glasses** are cut to Mrs. Birdsong's head. On anyone else, check the arms at the ears.
- **Heavy thinning** can open pinholes in the skin. Look at hands, ears and jaw, and use more triangles if you see any.
- **Nobody but Mrs. Birdsong has been approved.** The playable doll and a made-up wig were used to test the tools, not as finished characters.
- **Speed on a phone** hasn't been measured.

When something here turns out wrong, fix the tool and add what you learned to [references/numbers.md](references/numbers.md). The Skill House keeps a matching copy in `skills/felt-yarn-character`, so update both.
