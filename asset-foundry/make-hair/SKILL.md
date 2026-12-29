---
name: make-hair
description: "Make, refine or review a Where Stars Hatch player's yarn hairstyle against an approved sheet, from a grey lock through phone thinning, Serena's approval and Test room checks."
license: Founder-owned; all rights reserved
metadata:
  version: "0.3.3"
---

# Make hair

Read [2.18](../../design/handoff-player.md#218--the-first-twelve-hairstyles) for approvals. Use the [workbench](../../experiments/player-yarn/README.md#make-a-style) for commands. **All of the first styles are approved.**

1. Study the approved sheet. Trace one lock from root to tip, the parting and the outside edge. CH-11 gives one angle. Say which views you inferred.
2. Make **one grey lock**. Put it beside a close crop at the same angle and size. Follow each turn by eye. Fix the path before repeating it.
3. Fill the head. Check the [grey shape](../../experiments/player-yarn/look-loose-curls-grey-r02.jpg) from back and side first, then front and three-quarter. The camera follows from behind. Look through gaps against a plain background.
4. Add yarn, dye and shadow. Leave the dye alone when deepening recesses. Check bright outer turns against shaded inner strands.
5. Thin a copy. Straight hair should land under 30,000 triangles including wool, coils and plaits under about 50,000. For coils, add a row to `PACKED` in `game/tools/bake-light.mjs`, which removes what nobody can see ([D-175](../../design/decisions.md#d-175--lighter-curls-coils-plaits-and-locs)). Keep the soft cap under the curls whole, and the short hairs at the hairline. Recheck the outline, parting, tips and movement against clothing and hands.
6. Show Serena the sheet beside Deep and Light, front, side, back, three-quarter and close. Name the differences. **Wait for approval before integration.**
7. Save the generator, full and light models, shade and studio changes. After approval, register the style, record her words and check the hosted Test room from front, side and back on both skins in every available dye.

## Shape in studio, colour in garden

Use the offline studio only for silhouette, proportions, hairlines and seams. Before changing any colour numbers, switch to the live PlayCanvas garden. Judge final dyes, sheen and fuzz there at noon from both the sunny and shaded sides. Never tune them in the studio or recalibrate studio lighting to mimic the garden. The live sky, lights, `felt-yarn.js` and tone mapping decide the colour.

From the repository root, run `python3 game/tools/snap-hair.py afro silver side` to build the private hosted game and save `afro-silver-side.png` in the current directory. Add `--skin deep` to check the same view on Deep skin. Set up once with `npm ci --prefix game`, `python3 -m pip install playwright` and `python3 -m playwright install chromium` (skip the last step with Chromium on PATH).

On a private hosted build, append `?snap=hair&hair=afro&haircolour=silver&view=side`. This opens a HUD-free pretend garden at dry noon. Add `&skin=deep` for Deep skin. Use keys from [you.js](../../game/src/core/you.js) and `front` (default), `side` or `back`. Remove the query to return to normal.

## What changed the result

| Problem | Before → after | Fix |
| --- | --- | --- |
| Basket weave | [First head](../../experiments/player-yarn/look-curls-basket.jpg) → [Separate locks](../../experiments/player-yarn/look-loose-curls.jpg) | Give each slimmer corkscrew its own path down and out. Keep neighbours side by side. |
| Zigzag ringlet | [Reconstruction of first path](../../experiments/player-yarn/look-ringlet-zigzag.png) → [Grey lock](../../experiments/player-yarn/look-curls-waves-locks.jpg) | Tilt each turn back along the path so the centre opens. Bring turns closer and curl the tip. |
| Chain links | [Side and back](../../experiments/player-yarn/look-curls-waves-grey.jpg) → [r02](../../experiments/player-yarn/look-loose-curls-grey-r02.jpg) | Tighten and pack coils, stagger starts, mix sizes and directions. Put shorter, darker curls underneath. Keep the cheek pieces. |
| Holes at the parting | [Before and after](../../experiments/player-yarn/look-soft-waves-part-r02.jpg) | Keep the thick locks bending together from smooth roots into deeper waves and upturned ends. Slip short, shaded strands **under** the gaps. Check obliquely too. |
| Cornrows looked balding | [Wide gaps](../../experiments/player-yarn/look-cornrows.jpg) → [Closer rows](../../experiments/player-yarn/cornrows-review/comparison.jpg) | More rows with fuller starts. Fourteen from the hairline and eight behind ears and at the nape widen over the crown and narrow into the low bun. |

## Straight hair

From the [bob](../../experiments/player-yarn/look-bob.jpg) and [long straight](../../experiments/player-yarn/look-straight.jpg), December 29, 2026. Start from [shell.py](../../experiments/player-yarn/straight/shell.py). Curls hide mistakes that straight strands show.

- **Press a shell, then lay strands on it.** Long straight began as separate ropes: 61,564 triangles, and they splayed open when she knelt. [shell.py](../../experiments/player-yarn/straight/shell.py) makes each part one closed sheet, pressed into strands outside with a dark lining inside, and lays thin loose strands on about a third of them. It's 27,010 and can't come apart. The bob went from 45,869 to 22,472 the same way. Start here for straight hair.
- **Measure height from the scalp.** Lines drawn in the air hovered over the forehead. Give each point near the head a height above the skin, almost none at the parting and hairline.
- **Overlap sheets that meet,** and lay a strand down the seam. Edges that only touch let in pinpricks of light when the hair swings.
- **Look from the front for ears.** A shell stands away from the cheek, so the bob needed a small sheet between.
- **Chunky strands need deeper grooves** (`groove`) and closer grain (`grain`), or they look like flat ribbon.
- **Past the shoulders, split at the shoulder:** some falls forward to the chest, the rest behind. Hair on the back must lift straight off it, all one way (`WAIST` in `hair-sway.js`), or it parts round the spine.
- **Comb it, don't place it.** At every step from parting to hem, let the strands share one line round the head between them. They then lie side by side with no holes. Start half at the parting and feed the rest in lower down, thin and from underneath, so the crown stays fine.
- **Small differences only.** Vary width by about a fifth, and depth and length by a little. Let one strand in nine stray over its neighbour. Strong wobble looks like noodles. Perfect evenness looks like a helmet.
- **Get the outline from the sheet.** The bob keeps widening to the mouth, then turns under in one long curve. A round dome with straight sides looks like a box, and a tight tuck looks like a hook.
- **Dark gaps need two things:** a groove pressed deep between strands with a dark lining behind, and shade down the sides of each strand. Strands that overlap too much go flat.
- **A tucked lock is its own piece.** Gather the sheet's front edge back over the rim of the ear and lay one tapering lock, with a finer one closing in on it, along that edge. Bring the face strands right up to the front of the ear. Put darker strands below the ear. Keep the lock still while the rest swings. A whole ear needs the whole scalp (`scalp: true`).
- **Bend over a longer stretch.** The usual swing makes an elbow in a straight strand when you kneel. `Ease` in `comb.py` spreads it.
- **Check for daylight in green.** The clean-up step drops wool it thinks is hidden and leaves pinholes. `hold` keeps it. Run `leaks.py`, and look from below at the parting and while kneeling.

## Clipped hair and dyes

From the [fade](../../experiments/player-yarn/look-fade.jpg) and [shaved head](../../experiments/player-yarn/look-shaved.jpg), approved ([D-177](../../design/decisions.md#d-177--fade-shaved-head-and-five-more-dyes)).

- **Thin it hair by hair.** Fading the whole layer shows as rings round the head, since a phone has only four steps of see-through.
- **Run the short hairs on under the coils,** or skin shows in pinholes where the two meet. Bring the glow down, or the thin edge turns ashy.
- **Choose dyes in the garden at noon,** from the shaded side and the sunny side. Studio light hid a steel-blue silver and an indigo lilac.

## Earlier builds

- [Locs and box braids](../../design/decisions.md#d-167--locs-and-box-braids) use `hanging`, `part` and `Swing` in [hair.py](../../experiments/player-yarn/hair.py). A loc is one uneven, round-ended felt rope. A braid has three interlaced strands and a loose end below the band. Keep gold thread separate from dye.
- [Cornrows and crop](../../design/decisions.md#d-172--cornrows-and-the-short-coily-crop) expose skin and ears. Use the whole scalp. Draw short hairs into each plait. For the crop, fill between tight coils with smaller, lower ones, stop the underwool inside the hairline and soften the edge with short hairs. The notes don't explain the exact spacing values.
