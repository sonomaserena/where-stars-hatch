# CH-29 — Bunny Bloom, The Dandelion Fairy | Expression sheet r01

- Status: `art-approved` (founder acceptance, 2026-12-22). Concept art only.
- Assignment: `CH-29-expressions`; required focus; `expression-sheet@1`.
- Intended artwork: `concept-art/companions/CH-29-expressions-r01.png` and `concept-art/companions/CH-29-expressions-r01-page-2.png`. [Brief](CH-29-expressions-r01.json) · [Studio guide](CH-29-expressions-r01.guide.json). Pinned source: `954fd8d18a4bf198e9d561bfae3ff096783f0de9`.

## Part 1 — Production specification

### 1. Sources

- `concept-art/companions/CH-29-turnaround-r01.png` (SHA-256 46371056c8cd2d5496b681c78b968a7dac26a03fbf7b355b9ababce4110fa4af), exact accepted identity.
- `concept-art/companions/CH-06-hatchling-expressions-r01.png` and `concept-art/companions/CH-06-hatchling-expressions-r01-page-2.png`, approved bunny emotion language; not identity.
- CH-06 hatchling expression plan and CH-28/29 turnaround plans; CH-30/31 r01 for strip layout.

### 2. Identity

Exact CH-29 accepted front: pearl-cream plush felt, center seam, dark brown oval eyes, tiny pink nose, w mouth, deeper rosy cheeks; cream blossom and sage leaf crown, cream floral chest ruff with gold pendant. Long pink-lined lop ears, cream scallops viewer-left, tapered teardrops viewer-right. Two paired rounded dandelion-fluff fans lavender viewer-left with scallop edging, peach viewer-right with teardrop edging, fine gold veins and three glowing star points joined in one triangle on each wing. Reverse in rear. Round short pom tail, no forehead crescent, no upright ears. Every portrait is one fictional genetic example. Expressions change eyes, lids, mouth, blush, ear angle, head and posture, not markings, fabric or other inherited traits. Current accepted turnaround governs.

### 3. Exact Studio arrangement — expression-sheet@1

Two pages; 14 states, 6 full-body poses, 2 still alternatives and two 5-step strips. Same frontal camera and head size across semantic grid. Art captions outside portraits.

- **Neutral** (generate; `expressions.neutral.neutral`): Facing front, round open eyes, closed w-mouth, floppy ears hanging naturally. Keep inherited identity fixed.
- **Happy** (generate; `expressions.expressions.expression-1`): Bright open eyes, small open smile, ear tips lifted slightly. Keep inherited identity fixed.
- **Delighted** (generate; `expressions.expressions.expression-2`): Closed upward arc eyes, wide laugh, lop ears perked. Keep inherited identity fixed.
- **Curious** (generate; `expressions.expressions.expression-3`): Wide eyes, small smile, tilted head, one floppy ear raised a little. Keep inherited identity fixed.
- **Sleepy** (generate; `expressions.expressions.expression-4`): Downward closed arcs, head lowered, ears flopping back. Keep inherited identity fixed.
- **Startled** (generate; `expressions.expressions.expression-5`): Wide eyes, round O mouth, floppy ears slightly lifted. Keep inherited identity fixed.
- **Content** (generate; `expressions.expressions.expression-6`): Closed upward arcs, gentle closed smile, relaxed ears. Keep inherited identity fixed.
- **Affectionate** (generate; `expressions.more.more-1`): Soft round eyes, gentle smile, deeper blush, lean toward viewer. Keep inherited identity fixed.
- **Mischievous** (generate; `expressions.more.more-2`): One wink, sly half-smile, one ear shifted. Keep inherited identity fixed.
- **Determined** (generate; `expressions.more.more-3`): Upper lids angled toward nose, firm mouth, ears still. Keep inherited identity fixed.
- **Bashful** (generate; `expressions.more.more-4`): Gaze down aside, deeper blush, one paw near cheek, ears folded forward. Keep inherited identity fixed.
- **Confused** (generate; `expressions.more.more-5`): Tilt head, one ear out, small wavering mouth. Keep inherited identity fixed.
- **Proud** (generate; `expressions.more.more-6`): Chin up, pleased half-closed eyes, chest out, tiny smile. Keep inherited identity fixed.
- **Pouty** (generate; `expressions.more.more-7`): Downcast lowered eyes, small frown, ears drooped; gentle sulk. Keep inherited identity fixed.
- **Sleepy stretch** (generate; `expressions.body.body-1`): Both front paws raised, eyes closed, yawning smile, lop ears back. Preserve all genetic traits.
- **Ear twitch** (generate; `expressions.body.body-2`): Seated, one floppy ear flicking, wide eyes. Preserve all genetic traits.
- **Gentle hop** (generate; `expressions.body.body-3`): Small airborne hop with ears trailing and paws tucked, separated ground shadow. Preserve all genetic traits.
- **Loaf** (generate; `expressions.body.body-4`): Tucked into a soft ball with paws hidden, ears along back, content and awake. Preserve all genetic traits.
- **First flight** (generate; `expressions.body.body-5`): Actual hover above separated ground shadow with both broad fin-fan wings open, paws tucked. Preserve all genetic traits.
- **Sheltered sleep** (generate; `expressions.body.body-6`): Curled asleep with wings folded over body, crown retained, short pom tail. Preserve all genetic traits.
- **Happy muted** (generate; `expressions.mute.muted`): Happy, open eyes small smile, full-body pose without effects.
- **First flight still** (generate; `expressions.mute.reduced`): Hovering with both wings open, paws tucked. No motion lines.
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
- **Production notes** (`strip.production-notes.text`): Eyes, lids, mouth, blush, ears and posture vary. Floppy ears bend, no change at root. Wings can lift and fold; three-point patterns and edge motifs unchanged. Inherited traits never change. Held targets, not timed frames. No audio or motion required; rig and motion unverified.

### 4. Review gate

All states and action/still poses, ten strip targets with matching endpoints; exact current accepted identity, sided motifs and anatomy; held expressions legible without sound or motion. No new variant.

## Open items

- Non-blocking: all rig, physical clearance, expressive movement, light and gameplay unverified; illustrations are not runtime evidence.

## Handoff

Register both pages only on artistic acceptance. Preserve stage turnarounds and earlier accepted art. No game change.

## Artistic acceptance — 2026-12-22

Founder accepted both pages in the corrected four-page Bunny batch. Momo and Selvedge independently inspected both exact images; wings read behind the body, and floral ruff is intentional. Loaf peach wing corrected; slight fold simplification is illustrative. Accepted turnaround governs actual anatomy and attachment. No rig, animation, fit or runtime behavior validated.

- `CH-29-expressions-r01.png`: 2433674 bytes; SHA-256 `31db878ac123fdd222becfca70a07a91f92f1c09bddd304a671a373953ab7d17`.
- `CH-29-expressions-r01-page-2.png`: 2586136 bytes; SHA-256 `1e317335dcbe08be8a55949d801be641c17f05b121f1b23a64086b64c11d75f9`.
