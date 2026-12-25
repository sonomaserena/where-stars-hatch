# ARC-001 cottage greybox: the first walkable blockout

**Replaced December 25, 2026** by the finished cottage ([D-134](decisions.md#d-134--home-the-cottage-goes-in-the-garden)). Its code and the Zones button are gone, and this page is history.

**Status:** built and published to the private test page on December 20, 2026 (D-061), at Serena's go-ahead ("start the greybox"). **Walked by Serena, and finished.** Her words, December 24, 2026: “already did this and came up with the cottage being bigger which is already in the plan”. Since D-062 the blueprint leads: this greybox was rebuilt to [blueprint r02](../concept-art/engine/plans/ARC-001-blueprint-r02.md) on December 20, 2026.

## How to reach it

Go in for the night, then tap **Look around inside** on the goodnight card. The evening waits outside. The toolbar's door button reads **Go outside** while you're in, and so does the action button by the door. Drag to turn the view, pinch to come closer, walk with the stick, and tap the stairs (or the action button at their foot or on the landing) to climb or come down. **Zones** at the top hides or shows the coloured overlay and its labels.

## What is built

Code: `game/src/core/cottage.js`, drawn on its own layer by the renderer as Look Closer's stage is (D-031). Tests: [`game/test/cottage.test.js`](../game/test/cottage.test.js).

Rebuilt on December 20, 2026 to [blueprint r02](../concept-art/engine/plans/ARC-001-blueprint-r02.md) (D-062), at Serena's request. The first build, at 6.0 m, showed the zones nearly touching and the fire under the loft. Those findings led to r02.

The room's frame puts the door at the front. Angles run from the door toward your right as you come in: 90° is the right wall, 180° the back.

| Element | Greybox value | Source |
| --- | --- | --- |
| Room | 7.0 m inside, 7.5 m outside, 38.5 m² | r02 §5, from its furniture budget |
| Wall | 3.4 m high inside, a 0.9 m knee wall above the loft floor | r02 §5 |
| Roof | rises 1.1 m per metre inward, apex 7.25 m; ring beam at 5.0 m | r02 §5 |
| Door | 1.0 × 2.2 m at the front; its inward swing drawn on the floor, hinged right | r02 §3 |
| Loft | over the back third, z < −0.93 m: 12.8 m², 33%; floor 2.5 m up, 2.3 m clear underneath, 1.0 m rail | r02 §3, §5 |
| Loft standing room | out to 2.73 m from the centre | where the roof still clears 1.75 m |
| Hearth | stone chimney breast at 172°: the stove in an inglenook between two stone cheeks under a lintel at 2.3 m; the breast rises through the loft between the beds | r02 §3 |
| Stair | right wall, 55° to 111°, then a landing to 124° on the loft's right-hand corner | r02 §3 |
| Steps | 13 risers of 0.192 m, 0.248 m going on the walking line, 37.7° | r02 §5 (the first build's was 41°) |
| Windows | round front right over the companion nook (38°), front left, stained glass (−75°), kitchen (−130°), washroom, and one beside each loft bed | r02 §5 |

The overlay marks every zone in r02 §3 with an envelope box for each piece of furniture in its §4 budget. Keepsakes are left of the door. Reading, the desk under the stained glass and the Garden Orrery are front left. The kitchen counter runs round the back-left wall with the table for two in front. The hearth sits in its nook, with the rug and two armchairs in the tall room just in front of the loft's edge. The washroom is back right under the loft, behind faint partitions. The companion nook is under the round front window, with the dressing mirror at its back by the stair's foot. On the loft, two equal beds lie heads to the knee wall, one either side of the chimney breast. A second person (1.7 m) stands by the armchairs. The largest companion, a Bloom, is 0.93 m to the ear tips with wings spread about 1.1 m, still an estimate until a Bloom is modelled.

## What walking it showed

These are observations from the tests and one headless phone-browser pass (an emulated iPhone 13, December 20), not yet from Serena's phone.

- From the default camera the whole 7 m ground floor reads in portrait, with the loft rail across the top and the fire glowing in its nook beneath it. The camera starts at 11 m rather than 8.4 m to fit the wider room.
- Walking toward the fire lifts the loft away, and the inglenook reads as a low stone recess with the stove inside it.
- On the loft the shallower roof crossed the view, so the greybox now hides more of the near roof while you are up there.
- The beds keep at least 0.6 m from the chimney breast (tested). A storage chest at a bed's foot would overhang the rail, so the chests stand beside the beds instead. That is a small departure from r02 §3, to settle in the furnished plan.
- Serena's first walk (December 20, 2026): “Much roomier.” She noticed the right-hand bed's box sits where you step off the stair. It does: at 134° the bed spans about 122°–146°, and the landing ends at 124°. The boxes are placeholders with no collision, so nothing needs fixing in the greybox. But the real bed would be in the way too, so the furnished plan should move or turn that bed clear of the landing while keeping 0.6 m from the chimney breast.
- Tap-to-travel climbs to the loft and back down (tested), and the stair's action button shows at its foot but not in the companion nook (checked).

## Not in the greybox yet

The companion doesn't come inside yet, and the tuck-in cushion stays outdoors (§7's migration is its own task). There is no furniture, and the exterior is unchanged. The roof hides with the wall pieces nearest the camera, which is the simplest form of the §8 cutaway. Landscape, muted and reduced-motion checks are still to do. Hearth and clock sounds play indoors as they did under the goodnight card.

## Her walk-through

Done. It made the cottage bigger ([D-062](decisions.md#d-062--the-cottage-is-sized-for-its-furniture-and-the-blueprint-leads)). The questions that stood here are closed. Smaller things, such as how the stair feels, get looked at in the real rooms.
