# CH-28 — Bunny Budling | Expression sheet r01

- Status: `art-approved` (founder acceptance, 2026-12-22). Concept art only.
- Assignment: `CH-28-expressions`; required focus; `expression-sheet@1`.
- Intended artwork: `concept-art/companions/CH-28-expressions-r01.png` and `concept-art/companions/CH-28-expressions-r01-page-2.png`. [Brief](CH-28-expressions-r01.json) · [Studio guide](CH-28-expressions-r01.guide.json). Pinned source: `954fd8d18a4bf198e9d561bfae3ff096783f0de9`.

## Part 1 — Production specification

### 1. Sources

- `concept-art/companions/CH-28-turnaround-r01.png` (SHA-256 5c43553d26ebc342b21b6668c954bab52c169f347c85a3481a28ff9fcb629a6c), exact accepted identity.
- `concept-art/companions/CH-06-hatchling-expressions-r01.png` and `concept-art/companions/CH-06-hatchling-expressions-r01-page-2.png`, approved bunny emotion language; not identity.
- CH-06 hatchling expression plan and CH-28/29 turnaround plans; CH-30/31 r01 for strip layout.

### 2. Identity

Exact CH-28 accepted front: pearl-cream plush felt, center seam, dark brown oval eyes, tiny pink nose, w mouth, deeper rosy cheeks. Broad floppy pink lined lop ears to shoulders, viewer-left cream scallops, viewer-right three tapered teardrops. Closed lavender petal bud viewer-left, peach right, gold central veins. Rear reverses colors. Buds attach dorsally on the upper back behind shoulders, never on neck or chest; front views show only small laterally occluded tips. Validate root, depth and occlusion against accepted side and rear views. Plump seated body, rounded paws, low cream short pom tail, no crown, ruff, forehead crescent or open wings. Every portrait is one fictional genetic example. Expressions change eyes, lids, mouth, blush, ear angle, head and posture, not markings, fabric or other inherited traits. Current accepted turnaround governs.

### 3. Exact Studio arrangement — expression-sheet@1

Two pages; 14 states, 5 full-body poses, 2 still alternatives and two 5-step strips. Same frontal camera and head size across semantic grid. Art captions outside portraits.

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
- **Bud practice** (generate; `expressions.body.body-5`): Standing a little taller, closed colored petal buds lifted slightly, without opening into wings. Preserve all genetic traits.
- **Happy muted** (generate; `expressions.mute.muted`): Happy, open eyes small smile, full-body pose without effects.
- **Sleepy stretch still** (generate; `expressions.mute.reduced`): Held stretch with both paws lifted, eyes closed in yawn. No motion lines.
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
- **Production notes** (`strip.production-notes.text`): Eyes, lids, mouth, blush, ears and posture vary. Floppy ears bend, no change at root. Closed buds lift and settle, not open wings. Inherited traits never change. Held targets, not timed frames. No audio or motion required; rig and motion unverified.

### 4. Review gate

All states and action/still poses, ten strip targets with matching endpoints; exact current accepted identity, sided motifs and anatomy; held expressions legible without sound or motion. No new variant.

## Open items

- Non-blocking: all rig, physical clearance, expressive movement, light and gameplay unverified; illustrations are not runtime evidence.

## Handoff

Register both pages only on artistic acceptance. Preserve stage turnarounds and earlier accepted art. No game change.

## Artistic acceptance — 2026-12-22

Founder accepted both pages in the corrected four-page Bunny batch. Founder rejected the initial candidate's collar-like wing buds. Both pages were edited so the paired closed buds are dorsal with the chest unobstructed; small lateral tips emerge behind the shoulders. Momo and Selvedge independently inspected exact final images against approved front, side and rear turnaround views; all expressions and poses retained. Far ear motif in angled hop is foreshortened. Earlier drafts remain unaccepted. Accepted turnaround governs actual anatomy and attachment. No rig, animation, fit or runtime behavior validated.

- `CH-28-expressions-r01.png`: 2304512 bytes; SHA-256 `65924f818f092bdab6af4612634933b77c5497ddc04f266e88352945fad3f12a`.
- `CH-28-expressions-r01-page-2.png`: 2351783 bytes; SHA-256 `0877feff46de700b9f79030f7d5084f296ca1b657244c5cd89cd8b9b1a9a683f`.
