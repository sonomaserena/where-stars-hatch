# Mrs. Birdsong, round 1

December 22, 2026. The first resident through the [Folkcraft Flow](../../asset-foundry/folkcraft-flow/SKILL.md), at step 3. **She is not in the game.** This round asked one question for Serena: can a resident with her own body borrow the doll's movements?

**Yes, in Blender.** The doll's Idle, Walk, Greeting and Sit turns play on her with none of them edited. Only the travel is scaled, by 0.86 for her shorter legs. Through Idle and Walk her lowest point stays within 0.004 of the floor (she is 1.90 tall). Not yet tried: Jog by eye, PlayCanvas, and a phone.

![Approved art above, round 1 below](beside-art.jpg)

- **[first-walk-r01.mp4](first-walk-r01.mp4)**: turning, walking, waving.
- **`mrs-birdsong-r01.glb`**: 205,408 triangles, colour per vertex. A working model, far too heavy for the game.
- **`build_model.py`** makes it from the [Meshy draft](../../assets/mrs-birdsong/meshy/01a29e55/task.json); **`render.py`** takes the pictures (Blender 4.3.2).

## What worked

- **Open the arms in the drawing first.** Her sheet rests her arms on the sweater. [open_reference.py](../../assets/mrs-birdsong/scripts/open_reference.py) turned them out, parted the legs and took off the glasses, using only her own approved views. One 20-credit draft came back with knit, hairline, curls and both gaps, and nothing fused.
- **Keep the doll's resting turns and bind each limb along her own arm and leg.** That is why the clips carry over.
- **The torso must not follow the arm below the sleeve,** or the sweater's waist pinches when she waves.

## Still wrong against the sheet

- She looks like smooth clay. No felt, loose wool or fibre yet, and that is on Serena's "not this" list.
- No contrast stitching on trousers and boots. Cuffs, silver-to-honey hair and the skin behind her ears have ragged colour edges. Skin is too orange and the ribbing too pink.
- Arms stand wider than on the sheet. The clips were made for a slimmer doll.
- Sitting is untested against a chair.
- Mitten hands only: no pointing finger, thumb or grip. Glasses are separate but fixed to the head. No face shapes, cuff turn, hats or props.

## Next

Felt, yarn and stitching, then the hands and sliding glasses, then the first-look page for her phone. Timing for her own walk is in the [clip notes](../../design/animation-references/README.md#ch-02-mrs-birdsong--motion-study-six-takes).
