# CH-13 — The Egg & the Meeting of Two Stars | Hatching r01

- Status: `art-approved` (founder acceptance, 2026-12-22). Concept art only.
- Assignment: `CH-13-hatching`; required focus; `motion-storyboard@1`.
- Intended artwork: `concept-art/companions/CH-13-hatching-r01.png` and page-2 PNG. [Brief](CH-13-hatching-r01.json) · [Studio guide](CH-13-hatching-r01.guide.json). Pinned source: `a4749c63a0f9b60bf2ffe35587b55ad309b5ab79`.

## Part 1 — Production specification

### 1. Sources and identity

- Original CH-13 artwork (SHA-256 2c6e6525237c521830c235f0ee7e0e736877e3d77afed3a2173385a294de6a4f); design/game-design.md §4; design/playable-slice-decisions.md D-016/D-021, founder accepted December 8 including landing in front of cottage steps.
- Exact CH-06 hatchling turnaround (SHA-256 94624c01b3971716091d18ad473063bdb8eb8559ee3a49e94e0212c8005f67f4); ARC-001 exterior (SHA-256 98a57c394c7d041bc549cc5f5eeeed834594baec929e3e06c53dc3f774e7fe36); celestial-folkcraft, visual-spec and motion-storyboard template.
- Original CH-13 egg: eight plush spiral felt bands, alternating two chart-derived colours, rounded braided cords on all seams and pale seed stitches. Closed egg never discloses family. Eight petals fold at a low connected base; overhead diagram governs count. Example sage/butter bunny matches approved CH-06 proportions and color pair; no genetic reroll or new trait. Cottage reference is ARC-001 exterior, not temporary gameplay geometry.
- Existing original artwork is preserved as source evidence; these pages expand its production/storyboard coverage, not a new egg or redesign.

### 2. Materials and timing

Use pale parchment, muted sage and butter-gold example bands, matte short wool felt, raised braided cream cord, sparse pale seed stitches, amber local warmth, ink-blue sky. Other sample pairs remain examples only. Exact values not fixed here; official chart rules govern. Three player warmings: faint glow and wobble, one stitched seam, then light through all seams and opening in a single third warming. No new waiting, growth currency, or fourth action. Character emerges and shell sparkles away; name constellation appears; sound optional. Reduced-motion still waiting egg and still reveal. Clock and walking controls wait during scene per D-021. No actual birth data, no species hints before reveal, no finalized UI or timing changes.

### 3. Exact Studio arrangement — motion-storyboard@1

P1 construction: closed state series, exact numbered overhead, lotus, four sample-pair eggs and macros. P2 eight beats and two still alternatives. Rendered whole-page art arranges these slots as a readable spread; Studio guide is editable derivative, not a gameplay screen.

- **Baseline** (generate; `studies.baseline.baseline`): Closed opaque felt egg, no illumination.
- **Warm 1** (generate; `studies.states.state-1`): Faint inner warmth and subtle wobble; closed shell and no luminous seam.
- **Warm 2** (generate; `studies.states.state-2`): Single stitched seam glows, same shell closed.
- **Warm 3** (generate; `studies.states.state-3`): All seams softly illuminated just before third warming opens the shell.
- **Lotus open** (generate; `studies.states.state-4`): Eight padded connected bands folding outward into petals, four sage and four butter, no shattering.
- **Eight-petal overhead** (generate; `studies.states.state-5`): Direct overhead eight numbered radial alternating petals, same base and each attached; governs count.
- **Example colours** (generate; `studies.states.state-6`): Four example paired felt colourways; same silhouette, no family cue.
- **Felted band** (generate; `studies.layers.layer-1`): Matte directional nap and felt panel seam.
- **Braided cord** (generate; `studies.layers.layer-2`): Rounded braided thread crossing seam.
- **Seed stitch** (generate; `studies.layers.layer-3`): Pale tiny embroidery speckles in wool.
- **Soft glow** (generate; `studies.layers.layer-4`): Subtle internal warmth through fibers.
- **The two stars** (generate; `storyboard.beats-a.beat-1`): Two stars in example sage and butter, spiraling from real sky toward cottage.
- **The egg** (generate; `storyboard.beats-a.beat-2`): One egg lands on clear path in front of cottage steps, soft bounce and flash.
- **First warming** (generate; `storyboard.beats-a.beat-3`): Faint warmth and wiggle, no family hints.
- **Second warming** (generate; `storyboard.beats-a.beat-4`): One seam glows.
- **Third warming** (generate; `storyboard.beats-b.beat-1`): Every seam glows immediately before opening.
- **Lotus opens** (generate; `storyboard.beats-b.beat-2`): Same eight petals open, interior light, no identifiable creature yet.
- **Hello little one** (generate; `storyboard.beats-b.beat-3`): Approved CH-06 example sage/butter bunny rises from shell only after opening; independent ornament, four paws, one tail.
- **First meeting** (generate; `storyboard.beats-b.beat-4`): Same hatchling next to player shoe for illustrative scale; shell gone; name constellation suggested, not final typography.
- **Waiting egg** (generate; `storyboard.alt-a.still-1`): Still closed egg waiting on path; no falling motion.
- **Still reveal** (generate; `storyboard.alt-a.still-2`): Same bunny in opened lotus, no motion required.

### 4. Review gate

Exactly eight petals in overhead, four of each colour; connected base, no extra petals implied by diagram. Same colour-pair through warming and opening; visible depth and perspective may occlude petals, overhead governs construction. Warming reads distinctly, no family visible until reveal, exact hatchling shape, no new anatomy; recognizable cottage and clear path; no illegible captions or extra controls. Static alternative keeps intent. The illustrative emotion and construction do not establish measured fit, rig, timing, accessibility implementation or game behaviour.

## Open items

- Non-blocking: physical petal articulation, geometry, camera and effect timing, sound/readability and device tests remain downstream. Existing founder-confirmed playable step is unchanged.

## Artistic acceptance — 2026-12-22

Founder accepted both exact pages. Momo and Selvedge independently reopened final images against original CH-13, CH-06 turnaround and ARC-001 exterior. P1: corrected faint internal Warm 1 glow and alternate sage/butter petal count; overhead depicts eight numbered attached petals, four each. P2: corrected sample bunny palette and leaf/scallop ornaments in all three appearances, faint Warm 1; eight beats and two reduced-motion stills. Perspective panels can occlude petals and are less exact than overhead, which governs count and alternation. First cottage vignette omits small shuttered left window/finial; ARC-001 exterior governs. Stars suggest the name, actual name/card remains established design/code. No physical, rig, timing, fit or runtime approval. The original legacy plate remains archived in place as the source of the accepted egg identity, not a competing active assignment sheet.

- `CH-13-hatching-r01.png`: 2468509 bytes; SHA-256 `e061107aeae504f9e83d46319f50b1684fcf2974160d4e3d7c815b3cc10ead52`.
- `CH-13-hatching-r01-page-2.png`: 2573606 bytes; SHA-256 `963622f71a22dc2726802819232975a74b043a9897961c69382ce47b79bcdaa5`.
