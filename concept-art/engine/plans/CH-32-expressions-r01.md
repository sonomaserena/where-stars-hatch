# CH-32 — Axolotl Budling (The Pond Blossom) | Expression sheet r01

- Status: `art-approved` (founder acceptance, 2026-12-22). Concept art only.
- Assignment: `CH-32-expressions`; required focus; `expression-sheet@1`.
- Intended artwork: `concept-art/companions/CH-32-expressions-r01.png` and `concept-art/companions/CH-32-expressions-r01-page-2.png`. [Brief](CH-32-expressions-r01.json) · [Studio guide](CH-32-expressions-r01.guide.json). Pinned source: `a7813068027bd2cb250b1333854de8fb11e71bf9`.

## Part 1 — Production specification

### 1. Sources

- `concept-art/companions/CH-32-turnaround-r01.png` (SHA-256 ce052ac04f3a07396d8457e207edebde4eca8f91b204ec5aaa9e2db3966f23b4), exact accepted identity.
- CH-07 hatchling expression plan, established axolotl emotion language; CH-28 accepted expression pages as layout reference only, never identity.
- CH-07 hatchling expression plan and CH-32/33 turnaround plans; CH-28/29 expression r01 for strip layout.

### 2. Identity

Exact CH-32 accepted art: rose plush, cream chest, broad round head, dark glossy oval eyes, small w mouth and lavender cheek freckles, no forehead symbol. Pink head frills follow the accepted illustrated front/side silhouette with scalloped cream embroidery viewer-left, flowing waves viewer-right. Closed lavender dorsal bud viewer-left, sage right, gold facing crescents; reverse in rear. Roots on upper back, behind shoulder and distinct from gills, never collar or chest. Four rounded paws and one long scalloped pink fan tail rooted at rump; no open wings, no extra limbs or redesign. Every portrait is one fictional genetic example. Expressions change eyes, lids, mouth, blush, frill movement, head and posture, not markings, fabric or other inherited traits. Current accepted turnaround governs.

### 3. Exact Studio arrangement — expression-sheet@1

Two pages; 14 states, 5 full-body poses, 2 still alternatives and two 5-step strips. Same frontal camera and head size across semantic grid. Art captions outside portraits.

- **Neutral** (generate; `expressions.neutral.neutral`): Facing front, round open eyes, closed w-mouth, gills resting evenly. Keep inherited identity fixed.
- **Happy** (generate; `expressions.expressions.expression-1`): Bright open eyes, small open smile, gills lifted slightly. Keep inherited identity fixed.
- **Delighted** (generate; `expressions.expressions.expression-2`): Closed upward arc eyes, wide laugh, gills fanned. Keep inherited identity fixed.
- **Curious** (generate; `expressions.expressions.expression-3`): Wide eyes, small smile, tilted head, one side of gills lifted. Keep inherited identity fixed.
- **Sleepy** (generate; `expressions.expressions.expression-4`): Downward closed arcs, head lowered, gills drooping back. Keep inherited identity fixed.
- **Startled** (generate; `expressions.expressions.expression-5`): Wide eyes, round O mouth, gills flared. Keep inherited identity fixed.
- **Content** (generate; `expressions.expressions.expression-6`): Closed upward arcs, gentle closed smile, relaxed gills. Keep inherited identity fixed.
- **Affectionate** (generate; `expressions.more.more-1`): Soft round eyes, gentle smile, deeper blush, lean toward viewer. Keep inherited identity fixed.
- **Mischievous** (generate; `expressions.more.more-2`): One wink, sly half-smile, one side of gills shifted. Keep inherited identity fixed.
- **Determined** (generate; `expressions.more.more-3`): Upper lids angled toward nose, firm mouth, gills firm. Keep inherited identity fixed.
- **Bashful** (generate; `expressions.more.more-4`): Gaze down aside, deeper blush, one paw near cheek, gills folded back. Keep inherited identity fixed.
- **Confused** (generate; `expressions.more.more-5`): Tilt head, one side of gills out, small wavering mouth. Keep inherited identity fixed.
- **Proud** (generate; `expressions.more.more-6`): Chin up, pleased half-closed eyes, chest out, tiny smile. Keep inherited identity fixed.
- **Pouty** (generate; `expressions.more.more-7`): Downcast lowered eyes, small frown, gills drooped; gentle sulk. Keep inherited identity fixed.
- **Sleepy stretch** (generate; `expressions.body.body-1`): Raised forepaws clear of head frills, yawning closed-eyed smile; broad tail at rump. Preserve inherited traits.
- **Happy wiggle** (generate; `expressions.body.body-2`): Seated with joyful grin and tail curving to one side. Preserve inherited traits.
- **Splash hop** (generate; `expressions.body.body-3`): Small three-quarter airborne hop with soft illustrative felt splash; dorsal buds distinct from gill and tail roots. Preserve inherited traits.
- **Frills fanned** (generate; `expressions.body.body-4`): Seated, pink gills spread, cream chest clear, rump tail visible. Preserve inherited traits.
- **Bud practice** (generate; `expressions.body.body-5`): Three-quarter, closed dorsal buds lift and settle without opening, tail rooted at rump. Preserve inherited traits.
- **Happy muted** (generate; `expressions.mute.muted`): Happy, open eyes small smile, full-body pose without effects.
- **Sleepy stretch still** (generate; `expressions.mute.reduced`): Held stretch, paws lifted, no movement cues.
- **1.00 peak** (generate; `strip.strip.step-1`): Delighted at strongest intensity; gradual settling toward neutral. Fixed traits.
- **0.75** (generate; `strip.strip.step-2`): Delighted three-quarter intensity; gradual settling toward neutral. Fixed traits.
- **0.50** (generate; `strip.strip.step-3`): Delighted half intensity; gradual settling toward neutral. Fixed traits.
- **0.25** (generate; `strip.strip.step-4`): Delighted trace of emotion; gradual settling toward neutral. Fixed traits.
- **0.00 neutral** (generate; `strip.strip.step-5`): Same neutral portrait with open dark eyes and closed w mouth, matching both endpoints. Fixed traits.
- **1.00 peak** (generate; `strip.strip-b.step-b-1`): Startled at strongest intensity; gradual settling toward neutral. Fixed traits.
- **0.75** (generate; `strip.strip-b.step-b-2`): Startled three-quarter intensity; gradual settling toward neutral. Fixed traits.
- **0.50** (generate; `strip.strip-b.step-b-3`): Startled half intensity; gradual settling toward neutral. Fixed traits.
- **0.25** (generate; `strip.strip-b.step-b-4`): Startled trace of emotion; gradual settling toward neutral. Fixed traits.
- **0.00 neutral** (generate; `strip.strip-b.step-b-5`): Same neutral portrait with open dark eyes and closed w mouth, matching both endpoints. Fixed traits.
- **Production notes** (`strip.production-notes.text`): Eyes, lids, mouth, blush, gills and posture vary. Gills root at head; paired closed buds root at upper back, never neck/chest. One tail rooted at rump. Verify depth and attachment against side/rear reference. Inherited traits fixed. Held targets, not timed frames; rig and motion unverified.

### 4. Review gate

All states and action/still poses, ten strip targets with matching endpoints; exact current accepted identity, sided motifs and anatomy; explicitly review wing depth/occlusion and single tail root against approved side/rear views; held expressions legible without sound or motion. No new variant.

## Open items

- Non-blocking: all rig, physical clearance, expressive movement, light and gameplay unverified; illustrations are not runtime evidence.

## Handoff

Register both pages only on artistic acceptance. Preserve stage turnarounds and earlier accepted art. No game change.

## Artistic acceptance — 2026-12-22

Founder accepted both exact pages. Momo and Selvedge independently reopened both final images before delivery. Dorsal buds attach behind shoulders, not gills; lavender-left/sage-right, duplicate tip removed, and single rump-rooted tail restored. All required expression, body/still and strip panels present; neutral endpoints preserve the intended semantic read. Original turnaround governs actual physical geometry. No rig, runtime or gameplay approval.

- `CH-32-expressions-r01.png`: 2226144 bytes; SHA-256 `797cfed8de41b7bda31c4827f2187f318794150fe06d695a6c0c5072b5b0c4b5`.
- `CH-32-expressions-r01-page-2.png`: 2457348 bytes; SHA-256 `4b5c1c654557d9d5c43106f9b25a415461015e8272cdde38b56b6f21f34ff999`.
