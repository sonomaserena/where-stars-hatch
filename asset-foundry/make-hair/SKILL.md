---
name: make-hair
description: "Make, refine or review a Where Stars Hatch player's yarn hairstyle against an approved sheet, from a grey lock through phone thinning, Serena's approval and Test room checks."
license: Founder-owned; all rights reserved
metadata:
  version: "0.1.0"
---

# Make hair

Read [2.18](../../design/handoff-player.md#218--the-first-twelve-hairstyles) for approvals. Use the [workbench](../../experiments/player-yarn/README.md#make-a-style) for commands. **Straight hair, fades and shaved heads are untested.**

1. Study the approved sheet. Trace one lock from root to tip, the parting and the outside edge. CH-11 gives one angle. Say which views you inferred.
2. Make **one grey lock**. Put it beside a close crop at the same angle and size. Follow each turn by eye. Fix the path before repeating it.
3. Fill the head. Check the [grey shape](../../experiments/player-yarn/look-loose-curls-grey-r02.jpg) from back and side first, then front and three-quarter. The camera follows from behind. Look through gaps against a plain background.
4. Add yarn, dye and shadow. Leave the dye alone when deepening recesses. Check bright outer turns against shaded inner strands.
5. Thin a copy. Aim for about 80,000 triangles or fewer including wool. Recheck the outline, parting, tips and movement against clothing and hands.
6. Show Serena the sheet beside Deep and Light, front, side, back, three-quarter and close. Name the differences. **Wait for approval before integration.**
7. Save the generator, full and light models, shade and studio changes. After approval, register the style, record her words and check the hosted Test room from front, side and back on both skins in every available dye.

## What changed the result

| Problem | Before → after | Fix |
| --- | --- | --- |
| Basket weave | [First head](../../experiments/player-yarn/look-curls-basket.jpg) → [Separate locks](../../experiments/player-yarn/look-loose-curls.jpg) | Give each slimmer corkscrew its own path down and out. Keep neighbours side by side. |
| Zigzag ringlet | [Reconstruction of first path](../../experiments/player-yarn/look-ringlet-zigzag.png) → [Grey lock](../../experiments/player-yarn/look-curls-waves-locks.jpg) | Tilt each turn back along the path so the centre opens. Bring turns closer and curl the tip. |
| Chain links | [Side and back](../../experiments/player-yarn/look-curls-waves-grey.jpg) → [r02](../../experiments/player-yarn/look-loose-curls-grey-r02.jpg) | Tighten and pack coils, stagger starts, mix sizes and directions. Put shorter, darker curls underneath. Keep the cheek pieces. |
| Holes at the parting | [Before and after](../../experiments/player-yarn/look-soft-waves-part-r02.jpg) | Keep the thick locks bending together from smooth roots into deeper waves and upturned ends. Slip short, shaded strands **under** the gaps. Check obliquely too. |
| Cornrows looked balding | [Wide gaps](../../experiments/player-yarn/look-cornrows.jpg) → [Closer rows](../../experiments/player-yarn/cornrows-review/comparison.jpg) | More rows with fuller starts. Fourteen from the hairline and eight behind ears and at the nape widen over the crown and narrow into the low bun. |

## Earlier builds

- [Locs and box braids](../../design/decisions.md#d-167--locs-and-box-braids) use `hanging`, `part` and `Swing` in [hair.py](../../experiments/player-yarn/hair.py). A loc is one uneven, round-ended felt rope. A braid has three interlaced strands and a loose end below the band. Keep gold thread separate from dye.
- [Cornrows and crop](../../design/decisions.md#d-172--cornrows-and-the-short-coily-crop) expose skin and ears. Use the whole scalp. Draw short hairs into each plait. For the crop, fill between tight coils with smaller, lower ones, stop the underwool inside the hairline and soften the edge with short hairs. The notes don't explain the exact spacing values.
