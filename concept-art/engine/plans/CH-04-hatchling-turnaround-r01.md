# CH-04 — Fox Hatchling | Turnaround r01

- Status: `approved` under [D-066](../../../design/decisions.md#d-066--cottage-concept-plans-are-pre-approved) and the founder's direction of 2026-12-21 to redraw the companion sheets with the same pre-approval. Drafted by Claude Code on 2026-12-21 at the founder's request ("Continue"). Plan approval is not artwork acceptance, fit validation or authorization to generate or spend.
- Assignment: `CH-04-hatchling-turnaround`, required; category companion; Studio family `character-turnaround@1`, the growth page hidden (the growth lineup is `CH-04-growth-lineup` and the expressions are `CH-04-hatchling-expressions`).
- Intended output: one one-page Studio concept; proposed destination `concept-art/companions/CH-04-hatchling-turnaround-r01.png`.
- Previous revision: none for this assignment. Until now it pointed at the founder-supplied family sheet `concept-art/companions/CH-04-fox-family.png` (SHA-256 `a35d40c4…ea989d8`), whose top row is the Hatchling turnaround. That sheet stays as it is.
- Structured brief: [CH-04-hatchling-turnaround-r01.json](CH-04-hatchling-turnaround-r01.json). Panel guide: [CH-04-hatchling-turnaround-r01.guide.json](CH-04-hatchling-turnaround-r01.guide.json).
- Source revision: `ee8949c`. Decisions D-016, D-022, D-024, D-025, D-050, D-066.

## Part 1 — Production specification

### 1. What this sheet is

The fox Hatchling is the fox line's first stage, the kit that tumbles out of the felt egg. Like the bunny, it exists twice already: as the top row of the founder's family sheet, and as the sculpted model in the game, made from crops of that sheet and accepted by the founder ([assets/hatchlings](../../../assets/hatchlings/README.md)). The model is what players see, so this sheet draws the fox to match it.

The family sheet came before the genetics, so this sheet adds them, using the same invented couple as the [CH-34 Budling](CH-34-turnaround-r01.md) and [CH-35 Bloom](CH-35-turnaround-r01.md) redraws so the three stages read as one fox. A Hatchling has no wing buds yet.

The shape reference is the clay render of the accepted model from four sides, made by Claude Code on 2026-12-21: `concept-art/companions/model-views/CH-04-hatchling-model-views.png` (SHA-256 `05fe1484…429d11`), from `assets/hatchlings/hatchling-fox.glb` (`9dfa2054…8c232d`), Blender 4 Cycles, untextured, orthographic.

Sources, inspected by Claude Code on 2026-12-21:

- The model views above, and `concept-art/companions/CH-04-fox-family.png` (`a35d40c4…ea989d8`), accepted.
- `concept-art/companions/CH-34-fox-budling.png` (`2e75d3eb…310987`) and the CH-34 redraw plan: the stage it grows into and the couple.
- [design/game-design.md](../../../design/game-design.md) §4; [D-025](../../../design/playable-slice-decisions.md); the element colours in `game/src/core/hatching.js`.

### 2. What stays exactly as accepted

The model's shape: a compact sitting kit with a big round head wider than its body, full cheeks, large upright pointed ears with tufted inner fur, short front legs together, small round feet and a big soft brush tail. Stitched seams down the centre of the face, over the crown and down the back. From the family sheet: warm apricot nubbly felt with ember shading, a cream face mask, cream ear tufts, a small cream chest bib, cocoa socks, a cream tail tip, large dark eyes, a small dark nose, a gentle smile and soft blush.

### 3. What the genetics put on it

The same invented couple as CH-34 and CH-35:

| Trait | Rule | On the turnaround |
| --- | --- | --- |
| Felt | One colour from each person's strongest element, about a third of the way: the first into the main felt, the second into bib, ear tufts and muzzle | The family's own apricot and cream, untinted, as the base. The tint is shown in the details |
| Ear ornaments | Each person's Venus shape, visible from hatching, in the ear on their side | Left ear tuft: a small fan of tapered teardrops (fire Venus). Right: a short run of flowing waves (water Venus). Small, embroidered into the cream |
| Moon mark | Fire rosier cheeks, water freckles, earth crown spots, air a gold forehead crescent | Air Moon: a small gold crescent on the forehead |
| Tail | Mars: short, curled up or a long sweep | Curled up: the brush lifts and curls behind the back, cream tip uppermost |

The model's tail sweeps down beside the body. That is one of the three Mars forms; this couple's tail curls up instead, so the tail is the one place the turnaround departs from the model views.

### 4. Exact Studio arrangement — character-turnaround@1

One page, with counts `details` 4 and `materials` 8; the growth page hidden. Art panels are generated, carry no text, and show the fox exactly as §2, sitting, on parchment, in soft neutral light, its shape matching the model views except for the curled tail. Diagrams are supplied vector drawings.

**Page 1 — Identity, turnaround and clearance**

- **Front** (generate; `identity.turnaround.front`): The fox Hatchling sitting, facing straight on, as §2 with the couple of §3, its shape matching the model's front view: big upright ears, the left tuft embroidered with tiny teardrops and the right with tiny waves, a small gold crescent on the forehead, front legs together.
- **Three-quarter** (generate; `identity.turnaround.three-quarter`): The same fox turned three-quarters to its right so its left side faces us, matching the model's three-quarter view: the teardrop ear, the round body, the curled brush rising behind.
- **Side** (generate; `identity.turnaround.side`): The same fox in profile facing right, matching the model's side view: the tall ear, the round cheek and short muzzle, the front leg, the back foot, and the brush curled up over its back with the cream tip on top.
- **Back** (generate; `identity.turnaround.back`): The same fox from behind, matching the model's back view: the seam down the crown and back, both ears, the brush curled up the middle of the back.
- **Scale** (generate; `identity.scale.lineup`): The fox Hatchling sitting beside the felt egg it came from, opened like petals, with the toe of a player doll's shoe at the edge for size.
- **Open front** (supplied; `identity.clearance.open-front`): Front outline of the model in an open pose: ears apart, front legs held off the bib, the gaps at the ear roots and armpits marked.
- **Open side** (supplied; `identity.clearance.open-side`): Side outline with the ear roots and the tail root marked, and the clearance between the curled brush and the back marked.
- **Clothing** (supplied; `identity.clearance.clothing`): Outline wearing a very small knitted sweater from Mrs. Birdsong: the neck opening, the tail left free, the ears outside, the fit points marked. No bud holes yet.
- **Ear ornaments** (generate; `identity.details.detail-1`): Four small upright fox ears with cream tufts side by side, each tuft embroidered with one Venus shape: tapered teardrops, rounded botanical leaves, soft scallops, flowing waves.
- **Moon marks** (generate; `identity.details.detail-2`): Four small Hatchling faces from the front, the same face each time: deeper rosy cheeks, freckles across the top of each cheek, soft spots on the crown, a small gold crescent on the forehead.
- **Mars tails** (generate; `identity.details.detail-3`): Three back views of the tiny rump, each with a cream-tipped brush: short and stubby; curled up over the back; a long brush that sweeps out and down along the ground.
- **Two colours** (generate; `identity.details.detail-4`): Three small front views of the same Hatchling, each felted with a different couple's two colours, leaning only about a third so each is still plainly an apricot fox: peach with a butter bib and tufts; sage with lavender; lavender with peach.
- **Head tilt** (generate; `identity.gesture.gesture-1`): Sitting, head tilted, one ear cocked, eyes wide, seen at the distance the player usually sees it.
- **Tiny pounce** (generate; `identity.gesture.gesture-2`): A small, slightly clumsy pounce, front paws down, rump up, curled tail high.
- **Curled up** (generate; `identity.gesture.gesture-3`): Curled into a ball asleep, nose tucked into its brush, ears laid back.
- **Materials**: eight swatches, §5.

### 5. Palette

The fox's own felt, as used on the CH-34 redraw, and the four element colours.

| Swatch | Value | Source |
| --- | --- | --- |
| Apricot felt | `#D99156` | Sampled from the accepted CH-34 sheet, the same family felt |
| Ember shade | `#B86B39` | Sampled from the accepted CH-34 sheet |
| Cream | `#F4DFC0` | Sampled from the accepted CH-34 mask and tufts |
| Cocoa | `#79513C` | Sampled from the accepted CH-34 socks |
| Fire peach | `#FF9F86` | `STAR_COLOURS.fire`, game/src/core/hatching.js |
| Earth sage | `#98CC86` | `STAR_COLOURS.earth` |
| Air butter | `#FFD866` | `STAR_COLOURS.air` |
| Water lavender | `#AD94EA` | `STAR_COLOURS.water` |

### 6. Review gate

- The turnaround matches the accepted model's shape from all four sides, apart from the curled tail, and the family sheet's face and felt.
- No wing buds.
- The two ear tufts carry two different Venus shapes; the forehead carries the gold crescent.
- The four Moon marks and three tails are each as D-025 describes.
- The felt tints lean only about a third; every one still reads as the apricot fox.
- No text or glyphs in the art.
- Review once, then file.

## Open items

- Non-blocking: the model views are untextured clay renders for shape only; the felt, face and colours come from the game's renderer and the family sheet.
- Non-blocking: the in-game model has the sweeping tail. A curled tail in game would need a tail variant on the model; this sheet only draws it.

## Image-generation brief

A warm storybook character turnaround of a tiny, round-headed sitting plush fox kit of apricot nubbly felt with hand stitching, big upright ears with cream tufts embroidered with teardrops in one and waves in the other, a small gold crescent on its forehead, a cream face mask and bib, cocoa socks, big dark eyes and a soft brush tail curled up over its back with a cream tip. Front, three-quarter, side and back on parchment in soft light. Then close studies: four ear embroideries, four faces with different small markings, three tail shapes, the same fox felted in three gentle colour pairs, a head tilt, a tiny pounce, curled asleep in its tail, and beside its opened felt egg. No text.

## Handoff

Saved with its brief and guide, approved and pushed; Momo picks it up from the repository. The family sheet is preserved. No game change.

## Review record

Founder accepted the [Fox Hatchling turnaround](../../companions/CH-04-hatchling-turnaround-r01.png) on December 21, 2026 Pacific after Momo and Selvedge visually reviewed the corrected sheet. The four Moon motifs read separately; the hero views retain the wingless silhouette, asymmetric ear embroidery and upturned brush. The Fire detail uses one teardrop as shorthand for the fan; lavender tint is subtle. Clearance sketches are illustrative, not fit validation. The older family sheet remains unchanged. No game assets or gameplay changed.
