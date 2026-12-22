# CH-07 — Axolotl family | Growth lineup r01

- Status: `art-approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and founder direction to redraw companion growth sheets. Drafted by Momo 2026-12-22 Pacific at founder request ("Continue"). Plan approval is not art acceptance or fit validation.
- Assignment: `CH-07-growth-lineup`; required companion group; `collection-lineup@1`.
- Intended output: `concept-art/companions/CH-07-growth-lineup-r01.png`; original and single-stage art remain intact.
- [Brief](CH-07-growth-lineup-r01.json) · [Studio guide](CH-07-growth-lineup-r01.guide.json). Pinned source: `d6b3094304b7547eb396572f967b8b47af33586c`.

## Part 1 — Production specification

### 1. What this sheet is

A comparative progression using exact accepted stage turnarounds, not a redesign. Original family art remains historical. Sources verified byte-for-byte:
- `concept-art/companions/CH-07-axolotl-family.png` (SHA-256 6a591540d216c019f410f73bac31cb72a812b73df0a140d9c183648101d31dbd), historical reference only.
- `concept-art/companions/CH-07-hatchling-turnaround-r01.png` (SHA-256 675405983816820a5a8d2eca0c118ce0fd97d71c18156b14be17f3f8bdf2f0e2), accepted stage master.
- `concept-art/companions/CH-32-turnaround-r01.png` (SHA-256 ce052ac04f3a07396d8457e207edebde4eca8f91b204ec5aaa9e2db3966f23b4), accepted stage master.
- `concept-art/companions/CH-33-turnaround-r01.png` (SHA-256 14fb359a94c38e5bfd725fe19b3188c1003f8873db12a6985b0bdea967148e83), accepted stage master.

### 2. What stays exactly as accepted

One invented couple; exact accepted front views at one seated baseline. Rose velvety plush, pearl-cream underside, stitched center seam, dark oval eyes, broad low smiling face, lavender cheek freckles. Six rose gill branches, viewer-left scallops and viewer-right waves. Hatchling round wide head, compact plump torso, stubby joined mitten paws, no buds and tail low behind. Pond Blossom has four developed mitten paws, layered petal frills, lavender closed bud viewer-left and sage right, opposing crescents, broader scalloped tail. Moonveil Dragon has six flowing translucent petal veils, separate rounded open fin-wings lavender left and sage right with inward opposing crescents, long silk veil tail and rounded webbed paws. Rear reverses colors; no horn, claws, scales, forehead star, or short/curl Mars variants. Canon length targets 100:135:165 nose-to-rump, not height or tail length. Illustrative only.

### 3. What is new

Aligned comparison, three side silhouettes, pond-distance reading, and common material/trait details. Individual accepted turnarounds govern construction; no new genetic variant.

### 4. Exact Studio arrangement — collection-lineup@1

One page, lineup 3, details 4, materials 6; members page hidden. Art panels carry no lettering.

**Page 1 — Axolotl growth at one scale**

- **Hatchling** (generate; `lineup.lineup.member-1`): Exact accepted front: round broad head, six feathery gills, lavender freckles, compact body, tiny joined mitten paws, no wing buds.
- **The Pond Blossom** (generate; `lineup.lineup.member-2`): Exact accepted CH-32 front, fuller pearl belly and developed paws, six frills, lavender closed bud viewer-left and sage closed bud right, opposing crescents, broad continuous pink fan tail.
- **The Moonveil Dragon** (generate; `lineup.lineup.member-3`): Exact CH-33 front, flowing halo of six rose petal veils, separate rounded fin-wings lavender left and sage right each with inward crescent and fine gold veins, pearl chest, webbed paws, sweeping pink silk tail.
- **Stage silhouettes** (supplied; `lineup.silhouettes.silhouettes`): Three brown side silhouettes at increasing nose-to-rump lengths, low long tails; no buds on Hatchling, closed bud on Budling, rounded open fin-wing on Bloom.
- **At pond distance** (generate; `lineup.distance.distance`): Three seated scenes at matching twilight pondbank camera distance, only Bloom glows softly.
- **Relative scale** (generate; `lineup.scale.with-resident`): Three aligned miniatures and cloth player shoe, illustrative.
- **Frill stitches** (generate; `lineup.details.detail-1`): Pink gills with tiny scallops viewer-left and waves viewer-right.
- **Wing development** (generate; `lineup.details.detail-2`): Rear paired closed buds and open rounded fin wings sage left lavender right, mirrored crescents facing each other, radial gold embroidery.
- **Tail fin development** (generate; `lineup.details.detail-3`): Three low long sweeping side-tail forms, graduating from simple plush to layered scalloped fan to multilayered silk veil, not different Mars variants.
- **Felt and organza** (generate; `lineup.details.detail-4`): Rose velvety seam, pearl plush, pink petal-veil and translucent organza with embroidery.
- **Materials**: six swatches, §5.

### 5. Palette

| Swatch | Value | Source |
| --- | --- | --- |
| Marshmallow Pink | `#F5D7DE` | Inherited CH-33 palette, illustrative not calibrated |
| Lotus Rose | `#E7A8C7` | Inherited CH-33 palette, illustrative not calibrated |
| Pearl Cream | `#FFF2EB` | Inherited CH-33 palette, illustrative not calibrated |
| Opalescent Silk | `#E4DDF1` | Inherited CH-33 palette, illustrative not calibrated |
| Earth Sage | `#98CC86` | Inherited CH-33 palette, illustrative not calibrated |
| Water Lavender | `#AD94EA` | Inherited CH-33 palette, illustrative not calibrated |

### 6. Review gate

Compare all three exact accepted front silhouettes and anatomy, sided wing/gill traits, lavender freckles, opposed crescents, correct tail progression, individual detail panels and visual continuity. Scale is illustrative, not measured.

## Open items

- Non-blocking: real nose-to-rump dimensions, wing envelope, tint, glow, fit and gameplay unverified.

## Image-generation brief

Warm rose felt axolotl growth comparison on parchment, exact accepted front anchors; small feathered gills become petal frills and translucent veils, closed buds become separate rounded fin-wings. Preserve face, paws, continuous tail and inherited features.

## Handoff

Use new lineup as sole active family comparison only when founder accepts. Preserve previous family and stage sources. No game change.

## Artistic acceptance — 2026-12-22 (Pacific)

Founder accepted after Momo and Selvedge visually inspected the exact corrected PNG with all three approved turnarounds. Final file `concept-art/companions/CH-07-growth-lineup-r01.png`, 2,312,465 bytes, SHA-256 `58cd5b56f23e1574f547df3db2397dc64fef1c67770edb0ba914ee4312b33a18`. First render showed an erroneous Hatchling bud in the side silhouette and a curled middle fin; a focused edit removed the bud, made the Bloom's open fin distinct from the gills, and restored the long sweeping tails at all three stages. Main six-gill identities, freckles, rose felt, lavender-left/sage-right opposing crescent buds and fins, reversed rear wing detail, rounded paws and all panels were preserved. Bloom gill scallops are subtle; the individually accepted stage turnarounds govern construction. Nose-to-rump scale illustrative, not measured. No fit, mesh, motion, lighting or gameplay validation. Supersedes original family sheet for this assignment only; previous artwork preserved. No game changes.
