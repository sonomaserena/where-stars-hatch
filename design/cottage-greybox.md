# ARC-001 cottage greybox: the first walkable blockout

**Status:** built and published to the private test page on December 20, 2026 (D-061), at Serena's go-ahead ("start the greybox"). Every size and position here is provisional. The greybox exists to test them against the [cottage brief](cottage-spec.md) before any blueprint, concept sheet or furniture is drawn. Nothing here is accepted until Serena has walked it on her phone. Since D-062 the blueprint leads: [blueprint r02](../concept-art/engine/plans/ARC-001-blueprint-r02.md) sets a 7.0 m room with the fire in an inglenook under the loft's edge, and this greybox is to be rebuilt to it.

## How to reach it

Go in for the night, then tap **Look around inside** on the goodnight card. The evening waits outside. The toolbar's door button reads **Go outside** while you're in, and so does the action button by the door. Drag to turn the view, pinch to come closer, walk with the stick, and tap the stairs (or the action button at their foot or on the landing) to climb or come down. **Zones** at the top hides or shows the coloured overlay and its labels.

## What is built

Code: [`game/src/core/cottage.js`](../game/src/core/cottage.js), drawn on its own layer by the renderer as Look Closer's stage is (D-031). Tests: [`game/test/cottage.test.js`](../game/test/cottage.test.js).

The room's frame puts the door at the front. Angles run from the door toward your right as you come in: 90° is the right wall, 180° the back.

| Element | Greybox value | How it was chosen |
| --- | --- | --- |
| Room | 6.0 m inside, 6.44 m outside, 28.3 m² | top of the brief's 5–6 m test range, because the full programme is long |
| Wall | 3.4 m high inside | a 0.8 m knee wall above the loft floor |
| Roof | rises 1.5 m per metre inward, apex 7.9 m | as steep as the present stand-in roof |
| Door | 1.0 × 2.1 m, at the front | clears the 1.7 m doll |
| Loft | over the back third, z < −0.8 m: 9.4 m², 33% of the floor | the brief's one-third target |
| Loft floor | 2.6 m up, 2.4 m clear underneath | standing room under it |
| Loft standing room | out to 2.37 m from the centre | where the roof still clears 1.75 m |
| Stair | right wall, 36° to 100°, then a landing to 118° onto the loft | "stairs right" |
| Steps | 13 risers of 0.20 m, 0.228 m going on the walking line, 41° | a steep cottage stair, at the usual limit |
| Under the stair | walkable from about the eleventh step | 2.15 m clear |
| Windows | six round ones: reading, kitchen, stair, washroom, and two in the loft | placeholders for the wheel window and bedside window |

The overlay marks every zone in §2 of the brief, with a rough box for each piece of furniture it needs: entry and keepsakes by the door, reading and the Garden Orrery front left, kitchen and a table for two on the left, the hearth at the back with a round rug and two armchairs, a washroom back right behind a faint partition, the companion nook inside the stair's curve with a dressing mirror by the door, and two equal beds under the loft's eaves. It also shows a second person (1.7 m) by the fire and the largest companion: a Bloom, 0.93 m to the ear tips with wings spread about 1.1 m. That wingspan is an estimate until a Bloom is modelled.

## What walking it showed

These are observations from the headless browser pass and the tests, not yet from Serena's phone.

- The interior is about twice as wide as the stand-in shell you see outside, which is 3.2 m across. The brief allows a stylized enlargement. A truly 6.4 m cottage with a 7.9 m roof would tower over a 7 m planet, so the enlargement is probably the right call, but it's a decision for the exterior sheet, not this one.
- The loft over the back puts the hearth under a 2.4 m ceiling, an inglenook, rather than in the double-height space the brief describes. The rug and armchairs straddle the loft's edge, so the living space is half under it. This is the main layout question to test.
- 28 m² holds every zone, but the kitchen, reading corner and companion nook envelopes nearly touch. 5.5 m would not fit them without overlap.
- The stair at 41° is as steep as a home stair should go. A gentler one needs more of the wall than the right side has between the door and the loft.
- From the default camera the whole ground floor reads in portrait, with the loft rail along the top. Under the loft, the loft lifts away so you can see the fire. On the loft, only the loft's labels show.

## Not in the greybox yet

The companion doesn't come inside yet, and the tuck-in cushion stays outdoors (§7's migration is its own task). There is no furniture, and the exterior is unchanged. The roof hides with the wall pieces nearest the camera, which is the simplest form of the §8 cutaway. Landscape, muted and reduced-motion checks are still to do. Hearth and clock sounds play indoors as they did under the goodnight card.

## Questions for Serena

1. Does the room feel like the right size for the two of you and the little one, or does it want to be smaller and cosier?
2. The loft is over the back, so the fire sits in a low nook under it. Does that feel snug, or should the fire stand in the tall open part of the room, with the loft over the door instead?
3. Is the stair easy to use, by walking and by tapping it?
