# COL-047 — Correspondence displays | Collection overview r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved): the founder pre-approves cottage concept plans. Drafted by Claude Code on 2026-12-20 at the founder's request ("start the correspondence displays plan"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `COL-047-overview`, group sheet, required; category decor; Studio family `collection-lineup@1`. Collection COL-DEC-05: DEC-019 Letter display board, PRP-017 Certificate and framed memory display, FUR-014 Keepsake chest, FUR-012 Writing desk, PRP-025 Envelopes and stationery, PRP-028 Resident postcards. Specification [Starpost §6](../../../design/starpost.md#6-gifts-memories-and-customization) with the [cottage specification](../../../design/cottage-spec.md).
- Intended output: one two-page Studio concept; proposed destination `concept-art/places/COL-047-overview-r01.png` and `-page-2.png`.
- Previous revision: none. The writing desk is as planned on [FUR-012](FUR-012-correspondence-r01.md); the certificate and frames as on [COL-033](COL-033-overview-r01.md). Stationery and postcards get their full designs on COL-043 and COL-046; here they appear as the displays need them.
- Structured brief: [COL-047-overview-r01.json](COL-047-overview-r01.json). Panel guide: [COL-047-overview-r01.guide.json](COL-047-overview-r01.guide.json).
- Source revision: `a4a0ae2d09f65f55041ace7d299b2422c7128ec5`. Decisions D-027, D-030, D-050, D-062, D-066.

## Part 1 — Production specification

### 1. What this collection is

Where the house keeps what people send each other. Starpost holds every letter in the Correspondence Book, and the house holds the few a player chooses to keep in sight: a postcard pinned to the letter board, a letter framed on the picture rail, a bundle put away in the keepsake chest. Beside them hang the house's first keepsakes, the framed Certificate of Hatching by the door and the pencil marks on the doorframe where the companion's height is measured at each stage ([game design, The doorframe](../../../design/game-design.md#the-doorframe)).

Two rules shape every piece. Displays are curated and bounded: the board holds a handful of things, not every wall. And they are private by default. A letter from the other real person is pinned folded with its seal showing; its words stay in the book unless both have agreed to show them.

Sources, inspected by Claude Code on 2026-12-20:

- `concept-art/places/COL-015-overview-r01.png` (SHA-256 `ab6e4634…286f`) and `-page-2.png` (`3f48607e…eebe`), accepted. The furniture family and the reading wall 268°–330° with its wall shelf near 307°.
- `concept-art/places/COL-034-overview-r01.png` (`b19bf69a…2981`), accepted. The textiles and decor hand: ribbons, embroidery, brass.
- `concept-art/places/ARC-001-interior-r01.png` (`fbfcaeec…c5b4`), accepted. The picture rail at +2.1, the door at 0° and the keepsakes and entry zone 325°–350°.
- [Starpost](../../../design/starpost.md) §6 and [game design](../../../design/game-design.md), the doorframe and the Certificate of Hatching.

### 2. The members

| Member | What it is | Provisional size |
| --- | --- | --- |
| DEC-019 Letter display board | A honey-framed board covered in cream linen, crossed by a lattice of dusty-rose and lavender ribbons held with small brass studs, so letters and postcards tuck under the ribbons without pins. Bounded: about eight things fit. | 0.8 × 0.6 m |
| PRP-017 Certificate and framed memories | The Certificate of Hatching on decorated parchment in a honey frame: a portrait, the pair's two star marks, a tiny footprint signature, its lettering drawn only as soft unreadable lines. Small honey frames that hang from the picture rail on cord, for a kept letter or a memory. Beside the door, the companion's height marks in pencil on the honey door casing, with two faint dotted lines and a soft future silhouette above. | Certificate 0.3 × 0.4 m; frames 0.15–0.25 m |
| FUR-014 Keepsake chest | A honey-wood chest with a gently domed lid, painted bands of small flowers, a brass hasp and corner caps, on low bun feet. The house's place for things put away together. | 0.7 × 0.4 × 0.45 m |
| FUR-012 Writing desk | As planned on FUR-012, with its pigeonholes. Shown here for the family. | 1.0 × 0.55 m |
| PRP-025 Envelopes and stationery | A small spread of envelopes and paper as they appear on the board and in the chest: cream, peach, sage and lavender, deckled edges, string and ribbon ties, wax seals. | Envelopes about 0.16 × 0.11 m |
| PRP-028 Resident postcards | A few illustrated postcards in the residents' kinds of stationery: a botanical, a pond scene, a little landscape, a fungi sketch, a celestial motif. Their backs carry only soft unreadable lines. | About 0.15 × 0.1 m |

### 3. Where they go

- The letter board hangs above the wall shelf near 307°, beside the writing desk, below the picture rail.
- The certificate hangs just left of the door at about 345°, at about +1.3. The height marks run up the inside of the door casing on that side.
- Framed memories hang from the picture rail, a few at a time, wherever the player chooses, within the bounded spots ARC-001-furnished sets.
- The keepsake chest stands on the floor of the keepsakes corner at about 335°, beside the round floor hatch from COL-033, clear of the door's swing.
- Everything pinned or framed has a preview and can be taken down. Real-person letters stay folded unless both people agreed to show them.

### 4. Exact Studio arrangement — collection-lineup@1

Two pages: lineup with counts `lineup` 6, `details` 4, `materials` 6; member close-ups with `members` 6. Diagrams are supplied vector drawings drafted from §2 and §3. Illustrations are generated, carry no text and no readable writing, and share one light, one parchment ground and one scale with the accepted furniture.

**Page 1 — Members at one scale**

- **Letter board** (generate; `lineup.lineup.member-1`): DEC-019: a honey-framed cream linen board crossed by a lattice of dusty-rose and lavender ribbons with small brass studs, three postcards and a folded letter tucked under the ribbons.
- **Certificate and frames** (generate; `lineup.lineup.member-2`): PRP-017: the Certificate of Hatching in a honey frame (decorated parchment, a small companion portrait, two star marks, a tiny footprint, its lettering only soft unreadable lines), and two small honey frames hanging from a picture rail on cord.
- **Keepsake chest** (generate; `lineup.lineup.member-3`): FUR-014: a honey-wood chest with a gently domed lid, painted bands of small flowers, a brass hasp and corner caps, on low bun feet, closed.
- **Writing desk** (generate; `lineup.lineup.member-4`): FUR-012 as planned: the small honey desk on turned legs with its arched gallery of pigeonholes, letters in two of them.
- **Envelopes** (generate; `lineup.lineup.member-5`): PRP-025: a small fan of envelopes in cream, peach, sage and lavender with deckled edges, one string-tied, one closed with rose wax.
- **Postcards** (generate; `lineup.lineup.member-6`): PRP-028: five illustrated postcards side by side: a botanical, a pond scene, a little landscape, a fungi sketch and a celestial motif.
- **Silhouettes at one scale** (supplied; `lineup.silhouettes.silhouettes`): The members in value only on one ground line in metres, the board and certificate at their hanging heights, with a 1.7 m doll and a Hatchling.
- **From the game camera** (generate; `lineup.distance.distance`): The accepted interior from the default high front camera, small as on a phone, with the letter board above the wall shelf by the desk, the certificate by the door, two frames on the picture rail and the keepsake chest in the keepsakes corner. The question is whether each reads at that size.
- **With a resident** (generate; `lineup.scale.with-resident`): A 1.7 m player doll tucking a postcard under a ribbon on the letter board, a bear Budling beside them holding up a folded letter to be pinned next.
- **Materials**: six swatches, §5.
- **Ribbon and stud** (generate; `lineup.details.detail-1`): Close view of a postcard's corner held under a crossing of rose and lavender ribbon at a brass stud on the linen.
- **Star marks and footprint** (generate; `lineup.details.detail-2`): Close view of the certificate's corner: two small star marks and a tiny footprint signature on decorated parchment.
- **Height marks** (generate; `lineup.details.detail-3`): Close view of the honey door casing with short pencil ticks at three heights, two faint dotted lines above, and the soft shadow of a winged future shape at the top. No numbers or dates drawn.
- **Hasp** (generate; `lineup.details.detail-4`): Close view of the keepsake chest's brass hasp and a painted band of small flowers on its domed lid.

**Page 2 — Member close-ups**

- **Letter board** (supplied; `members.members.close-1`): Front and section of DEC-019: frame, linen, the ribbon lattice and studs, and its bounded capacity of about eight items.
- **By the door** (supplied; `members.members.close-2`): Elevation of the wall and door casing just left of the door: the certificate at about +1.3, the height marks with Hatchling, Budling and Bloom estimates, the dotted future lines and the silhouette's place.
- **Frames on the rail** (supplied; `members.members.close-3`): The picture rail at +2.1 with cord-hung frames in three sizes and their spacing, and the bounded number of frame spots.
- **Keepsake chest** (supplied; `members.members.close-4`): Front, side and top of FUR-014 with sizes and the lid's swing.
- **Private by default** (supplied; `members.members.close-5`): A simple sequence of four small drawings: a letter in the book; a preview; the same letter pinned, framed or put in the chest; and taken down. Beside it, a real-person letter pinned folded with its seal showing.
- **Where they go** (supplied; `members.members.close-6`): Ground plan of the reading corner and the keepsakes and entry zone with the board, desk, certificate, height marks, picture-rail frame spots, keepsake chest and the floor hatch, furniture as outlines.

### 5. Palette

The accepted palette, unchanged.

| Swatch | Value | Source |
| --- | --- | --- |
| Honey wood | `#ECA140` | ARC-001, approved |
| Cream wool | `#F3E3C8` | COL-014, accepted; here linen and paper |
| Lavender | `#A99BC9` | ARC-001 door lavender, approved |
| Dusty rose | `#D49A9C` | COL-014, accepted; ribbon and wax |
| Moss sage | `#918A59` | LM-04 / COL-013 |
| Muted brass | `#C98D36` | ARC-001, approved |

### 6. Review gate

- All six members are present and belong with the accepted furniture and textiles.
- No readable writing, numbers or dates anywhere.
- The board is visibly bounded, a handful of things, not a wall of paper.
- A real-person letter is shown folded with its seal, never open.
- The desk matches the FUR-012 plan; no other furniture designed here.
- Review once, then file.

## Open items

- Non-blocking: full stationery, seals, stamps and resident postcards are COL-043, COL-044 and COL-046.
- Non-blocking: ARC-001-furnished fixes the frame spots and places the chest beside the floor hatch.

## Image-generation brief

The places a cottage keeps its letters, from the same hand as the accepted honey-wood furniture, on warm parchment in soft light: a linen letter board crossed with rose and lavender ribbons and brass studs holding a few postcards, the Certificate of Hatching in a honey frame, small frames on a picture rail, a domed painted keepsake chest, the little writing desk, a fan of coloured envelopes and five illustrated postcards. Then close details: a ribbon holding a postcard, the certificate's two star marks and tiny footprint, pencil height marks on the door casing with a winged shadow above, and the chest's brass hasp. No readable writing.

## Handoff

Saved with its brief and guide, approved under D-066 and pushed; Momo picks it up from the repository. Next: the Starpost system (PRP-024). No game change.

## Review record

Founder accepted both Correspondence Displays pages on 2026-12-20 after independent visual review. Approved for concept art only. Personal letters stay folded and sealed unless both people agree to display the words. The furnished plan governs physical placement; the cutaway and schematics do not verify fit, door or lid swing, or behavior. No final stationery approval and no game changes.

- Page 1: [COL-047-overview-r01.png](../../places/COL-047-overview-r01.png) · SHA-256 `75fc4193c9de5d36ace06d16a4d187dd763257df6b571162edd06a949ea75e3c`.
- Page 2: [COL-047-overview-r01-page-2.png](../../places/COL-047-overview-r01-page-2.png) · SHA-256 `9f818db832e2d34ac380e5732c5ed6f5307238f7f9802d08f0ba8aa6fd848898`.
