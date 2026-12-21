# CH-20 — Juniper | Identity turnaround supplement r01

- Status: `approved` under standing plan approval and Serena’s “Next”, 2026-12-21. Final artwork acceptance is separate.
- Assignment: `CH-20-identity-turnaround`, required; people; `character-turnaround@1`.
- Intended output: `concept-art/characters/CH-20-identity-turnaround-r01.png`.
- Structured brief: [JSON](CH-20-identity-turnaround-r01.json). Studio guide: [Guide](CH-20-identity-turnaround-r01.guide.json).
- Source revision: `0b43b39c4d44e7f61c3ead85f4dfd0d114c314f1`.

## Part 1 — Production specification

### 1. What this sheet is

Clarify layer, repair and boot continuity for the approved design. Visually inspected `concept-art/characters/CH-20-juniper.png` SHA-256 `8f0461b742386f34c411e2b39e47596c4c5c2012bdf56f22033d5bb85df92b90`, and `concept-art/wardrobe/CH-10-player-base-and-skin-tones.png` for player scale only, SHA-256 `e92e73909552a4b3e1475121cea2e47b73137c7d97a2ab9ad9a9df93c70b7452`. [Resident Bible II](../../../design/narrative/Volume-II-Wider-Community.md), Juniper §§A–D, governs gestures.

### 2. What stays exactly as accepted

Preserve the existing Juniper felt doll: light warm freckled face, clustered copper yarn high curls, single tucked yellow pencil at their right and leaf opposite, honey-and-cream striped knit, two brass buttons and two apple pockets on russet red overalls, one olive and one ochre patch, mismatched boots. The original front governs asymmetry: Juniper’s RIGHT leg has the olive boot and sage rolled cuff; LEFT leg has ochre boot and russet cuff. Their right is viewer-left at front and viewer-right at back. This clarifies the legacy rear view’s contradictory screen positions. No hand props in neutral renders.

### 3. What is new

Support angle continuity, boot asymmetry, scale and clothing joins. Preserve Juniper's warmth and grown-up character.

### 4. Exact Studio arrangement — character-turnaround@1

One landscape page, growth hidden, four details and eight material chips.
- **Front** (generate; `identity.turnaround.front`): Exact front, olive boot and sage cuff at viewer-left.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): Same figure turned right; near leg is olive boot.
- **Side** (generate; `identity.turnaround.side`): Nose-right profile, their right olive boot and sage roll in clear view.
- **Back** (generate; `identity.turnaround.back`): True back, physically consistent opposite screen positions: viewer-right olive boot with sage cuff; viewer-left ochre boot and russet cuff; single pencil viewer-right.
- **Relative scale** (generate; `identity.scale.lineup`): Standing next to accepted player with one illustrative baseline and no dimensions.
- **Open front** (supplied; `identity.clearance.open-front`): Open-arm line art showing sleeve-to-bib relationship.
- **Bent side** (supplied; `identity.clearance.open-side`): Crouched line-art clothing silhouette with visible cuff and knee shapes; not a fit claim.
- **Clothing joins** (supplied; `identity.clearance.clothing`): Separate back straps, two button joins, stitch patch and rolled cuff silhouettes.
- **Curls and pencil** (generate; `identity.details.detail-1`): One tucked yellow pencil and loose copper coils, opposite leaf.
- **Apple pocket** (generate; `identity.details.detail-2`): An original apple pocket edge and brass bib button with stitches.
- **Knee repairs** (generate; `identity.details.detail-3`): Olive and ochre repair patches; no new pattern.
- **Mismatched boots** (generate; `identity.details.detail-4`): Two mismatched felt boots olive and ochre, displayed separately.
- **Whole-arm hello** (generate; `identity.gesture.gesture-1`): A large friendly whole-arm wave.
- **Checking pockets** (generate; `identity.gesture.gesture-2`): Patting both apron pockets; pencil still in hair.
- **Rolling apple** (generate; `identity.gesture.gesture-3`): Moving after one rolling apple, no extra props.
- **Materials**: eight illustrative swatches from §5.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Copper yarn | `#B96339` | Concept approximation only. |
| Warm felt | `#E5AE7D` | Concept approximation only. |
| Mustard knit | `#C88F39` | Concept approximation only. |
| Cream knit | `#E4CA9D` | Concept approximation only. |
| Russet felt | `#A8574D` | Concept approximation only. |
| Sage repair | `#7F8257` | Concept approximation only. |
| Ochre boot | `#B37836` | Concept approximation only. |
| Muted brass | `#B8894F` | Concept approximation only. |

### 6. Review gate

Match identity and physically consistent mismatched boots and cuffs; no measurements or game validation.

## Open items

- Non-blocking: real fit, calibration and pose validation would require an actual asset.

## Image-generation brief

Celestial Folkcraft cloth doll, four matching views and illustrative scale, diagrams, four close-ups, three poses, eight material chips. Approved front appearance governs, rear positions flip to preserve anatomical sides.

## Handoff

Upon artistic acceptance, make the new sheet the only active turnaround. Preserve the original for its standalone basket, apple and pencil studies. Expressions and the game are unchanged.

## Review — 2026-12-21

Founder accepted r01 as concept art. It is the sole active turnaround; the original remains authoritative for the standalone basket, apple/stem and pencil studies. The main views govern apple pocket placement; one close-up groups two apples. The rear view preserves the anatomical boot, cuff and patch sides established by the front. No fit, color calibration, rigging or gameplay validation.
