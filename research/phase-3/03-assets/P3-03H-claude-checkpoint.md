# P3-03H first dressed checkpoint — Claude Code

**4 December 2026, 07:42–08:10 UTC.** The founder authorized construction ("Go") with these limits: about 45 assistant minutes and 25 active-machine minutes, USD 0, zero Meshy credits, one coiled hairstyle, one knit sweater, deeper brown skin, the existing face kept exactly, at most one bounded correction per component, and pictures returned for the founder's judgment. This is that checkpoint. **It is not accepted.** Founder review of the pictures is the next step, and production character selection and Gate 2 stay open.

## Inputs

The accepted private archives were not reachable here, so the base is the regenerated pair recorded in [the regeneration record](https://github.com/sonomaserena/where-stars-hatch/blob/957ae89/research/phase-3/03-assets/P3-03G-claude-regeneration-recovery.md): `hybrid-body.blend` `10df3621…` and `facial-study.blend` `a3ecf08f…`. Blender 4.3.2 official build `32f5fdce0a0a` (embedded Python 3.11.9, NumPy 1.24.3), with SciPy 1.14.1 and Pillow from a scratch `--target` directory. Standalone Python 3.13.18 made the knit maps and the feature mask.

## What was built

Everything is scripted in [`experiments/phase-3/gate-2/modular-appearance/claude`](../../../experiments/phase-3/gate-2/modular-appearance/claude). The working file is a new private derivative (`h-dressed.blend`, 85,390,774 bytes, SHA-256 `3690bb62…b89d`). No master was opened for writing.

- **Face and skin.** The blink and smile keys were carried onto the integrated rig as deltas (basis difference 0.0 mm). Body rest shape, the three body correctives and all five rig tracks are unchanged. The skin keeps the P3-03G Deep paint exactly. Only the finish changed: the face had glossy eyes that mirrored the room and so never went darker than the skin. The new material gives the felt a matte finish with a faint warm sheen, gives the painted eyes a satin finish, and keeps the original lacquer on the brows and mouth.
- **Sweater.** A separate skinned mesh grown from the body's torso and arm regions. It has an even ease of 8.5–10.5 mm, ribbed cuffs and hem, a rolled crew collar, original procedural stockinette and 2×2 rib, and a cream knitted star band on the chest and back. Weights are copied from the body, so it follows every clip.
- **Hair.** A tightly coiled short cut parented to the head bone: a shaped cap with a hairline that steps down at the temples and nape, covered in 1,682 small coil clusters, with fine bump in the shader.

| Component | Evaluated triangles |
| --- | ---: |
| Body (unchanged) | 135,364 |
| Sweater shell, with rim | 25,941 |
| Rolled collar | 3,048 |
| Hair cap and clusters | 9,672 + 33,640 = 43,312 |
| **Total** | **207,665** |

## Measured results

**Face readability** (P3-03G pixel regions, eye and mouth contrast in display code values, bare P3-03G Deep control against H):

| View | Eye contrast | Mouth contrast |
| --- | --- | --- |
| Close, neutral | 26.5 → 46.4 | 26.8 → 28.8 |
| Close, dusk | 16.0 → 26.5 | 14.1 → 15.3 |
| Game 375 × 547, neutral | 25.4 → 46.6 | 8.5 → 12.5 |
| Game 375 × 547, dusk | 14.9 → 26.0 | 3.8 → 6.5 |

The eyes nearly double in every view. The mouth improves only a little and is still faint at game size in dusk. Median skin brightness falls slightly (107.8 → 100.8 neutral) because the felt is less shiny. The paint colour itself is unchanged.

**Motion** (`motion-checks.json`, frames 1, 70, 116 and 182). The hand joints stay at least 387 mm from the hair, so there is no contact risk at the Greeting peak. **One real defect:** 3,266–3,379 sweater-shell vertices (about 27%) lie up to 5.6 mm inside the body. They sit in the underarm junction (z 0.80–0.87 m, |x| 0.17–0.21 m), in every sampled frame, including rest. Two independent tests agree on this (nearest-face sign and ray parity). It is hidden in the crease and does not appear in any render. It matters for export and for any engine-side clipping. The usual remedy is to delete or mask the body faces under the sweater, which also saves triangles. It was not attempted, because the correction budget was spent.

## Visual observations (assistant, not founder judgment)

The sweater reads clearly as a knitted garment at close range and at game size. The star band is legible on the chest and back. The waving sleeve follows the arm, and the seated hem clears the seat. The hair reads as a short coily cut and holds its shape from every angle, but its surface is fine-grained and pebbly rather than defined coils, and the hairline is still a little cap-like. The rolled collar and the cream edges at the cuffs and hem are somewhat ragged. The legs are bare: trousers were outside this assignment.

## Corrections used

- **Sweater:** one correction, gating the star band to the front and back so it no longer left stray cream marks on the shoulders.
- **Hair:** one correction, using lighter clusters, down from 144k to 43k triangles with no visible loss.
- **Default colour:** changed from rust to moss after side-by-side renders. Both colourways were rendered for the founder.

## Resources

About 28 minutes elapsed from authorization, all assistant-supervised. Active machine time was about 8 minutes: builds of about 7 s each, 27 final Cycles renders at 32 samples in about 2 minutes, plus previews and checks. USD 0, zero credits, no installs beyond the scratch directory.

## Not done, and what comes next

No GLB export, attachment sockets, LODs, engine import, dusk-gameplay movie or independent backup of the working file. The private renders and blend stay outside Git.

**Next decision: the founder's.** Do you like this direction? Which sweater colour do you prefer? If yes, the next bounded step is to fix the underarm overlap by hiding the body faces under the sweater, export a GLB, and recheck the mouth at game size.
