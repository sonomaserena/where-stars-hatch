# How far is the Bakery from home?

Keep the 15 m radius for the next playtest. Moving the Bakery to the orchard side puts a bend and a stretch of woodland between the cottage and the counter. The direct surface distance from the foot of the steps to the clearing centre rises from 9.83 to 20.89 m. On the proposed paths, walking to the conversation mark takes **26.3 s**, up from **10.8 s** at the original site and original mark. Walking to the new half-door takes about 28.5 s. Walking across grass may be quicker.

The [world source](../game/src/core/world.js) reserves the new clearing. It moves two trees and three bushes back onto the old spot, preserving the rest of the planting. The buildings, spur paths and resident marks here are design coordinates for implementation. Use the [placement table](lot-resident-placement.md) for turns and joins.

## How the walk feels

Leave the steps, follow the path around the house toward the orchard and turn off at leg 3 sample 18. The Bakery faces its own bend. Keep the first clear view of the croissant sign for the approach. Check this from the cottage steps and the bend with the actual camera. Nettle’s Gate now joins at sample 13 and skirts the south side of the Bakery. Keep the two entrances visually distinct. Their junctions are about 2.3 m apart along the loop. The two destinations have separate walks.

| Destination from the cottage steps | Walk, seconds | Jog, seconds |
|---|---:|---:|
| Railway | 18.7 | 9.4 |
| Little Bakery | 26.3 | 13.3 |
| Whispering Grove | 32.2 | 16.2 |
| Moonmirror | 34.0 | 17.2 |
| Lanternwood | 39.3 | 19.9 |
| Nettle’s Gate | 43.9 | 22.2 |
| Mushroom Hollow | 45.4 | 22.9 |
| Far Meadow | 47.6 | 24.0 |
| Workshop | 51.1 | 25.8 |

These estimates use the shorter direction around the loop, then the planned spur to P. Join leg 0 at the first sample at least 6.7 m from the cottage centre or take the last point of HOME_BEND in reverse. Walk at 1.010036 m/s, jog at 2 m/s. No pauses, acceleration or shortcuts. The old Bakery used leg 0 sample 26, a 7.23 m spur and P at z = 2. The new P is at z = 3.45.

[Decision D-129](decisions.md) increased the radius from 10.5 to 15 m. Its rough times for the original legs are close to today’s jogging pace. At walking pace the dock-to-hill and hill-to-orchard legs are each about 32 s. A trip taking the full loop from the steps is 109.56 m.

| Radius | Surface area relative to today | Loop at walking pace | Loop at jogging pace |
|---|---:|---:|---:|
| 15 m | 100% | 1 min 48 s | 55 s |
| 18 m | 144% | 2 min 08 s | 65 s |
| 20 m | 178% | 2 min 24 s | 73 s |

The larger cases recompute the loop curves and home bend in memory with the same angular landmarks and speeds. They exclude scenery generation and spur refitting. A larger sphere adds daily walking and increases the area to dress. First try a Bakery errand, a longer walk to the Workshop and a full circuit without jogging. If distant places still reveal themselves together from the normal camera, compare an 18 m prototype before committing to a resize. Keep an eye on the Railway beside the Moon Garden, where the reserved apron gap is just 0.32 m.

## Nine footprint checks

Local metres, with +z toward the first turn. Keep the 1.70 m reference doll beside the actual rig for comparison. Each packet gives coordinates. The following are calculated bounds for the listed shapes. The outer margin subtracts the ground bounds from the reserved radius, conservatively using flat coordinates.

| Site | Ground radius used | Outer margin | What sets the limit |
|---|---:|---:|---|
| [Lanternwood](build-packets/01-lanternwood.md) | 4.20 | 0.40 | Side crooks outside the 7.80 × 6.30 stone circuit. Check tallest hat and pole under the 2.00 lantern bases. |
| [Little Bakery](build-packets/02-bakery.md) | 3.50 | 0.30 | Full 5.10 × 3.00 body plus 0.25 each side. Farthest roof corner is √(2.80² + 2.10²). |
| [Workshop](build-packets/03-workshop.md) | 2.802 | 0.998 | Trial alcove including trim. The limiting side allows 0.80 from the workpiece before wall thickness. |
| [Whispering Grove](build-packets/04-whispering-grove.md) | 2.774 | 1.626 | Solid root core only. The overhead crown extends to 3.85, leaving 0.55. Keep the step-free route walkable beyond the core. |
| [Mushroom Hollow](build-packets/05-mushroom-hollow.md) | 3.056 | 0.344 | Rounded log ends behind separate ring and stump. The 0.13 gap between them is for scenery only. |
| [Moonmirror](build-packets/06-moonmirror.md) | 2.668 | 0.932 | Raised seat only. The flush ring reaches 2.827 and leaves 0.087 to the seat. |
| [Nettle’s Gate](build-packets/07-nettles-gate.md) | 2.440 | 0.960 | Wall and box set the limit. Check the 0.40 m retreat radius with the full coat and both chairs. |
| [Far Meadow](build-packets/08-far-meadow.md) | 3.889 | 1.111 | Alternative blanket positions. Test the 0.90 lute sweep off the approach and check the crown separately. |
| [Midnight Railway](build-packets/09-midnight-railway.md) | 2.582 | 1.018 | Combined bed and portal shell. Test actual rods, roof and sightlines from the open lookout. |

For the Bakery the original rear alignment put a body corner at 4.17. Moving the threshold to z = 1.15 and moving A, B and P together retains full scale. End the public walk at the door. Allow for curved ground under flat floors. At 3.50 tangent metres the bare sphere falls about 0.39 below a centre tangent plane. Fit foundations to sampled ground and blend the approach without a floating step.

## Reproduce and interpret

Run `node design/check-lot-fit.mjs` from the repository root. The checker reads the current placement rows, samples the game’s path geometry and uses the default autumn obstacle list, 0.35 m planting proxies, other reservations and three developed plots. The tightest sampled spur clearance is 0.570 m from the centreline for a 1 m lane. The closest sampled points on separate spurs are 2.315 m apart. A and B stay within 1.28 m of P. The Bakery marks have at least 1.15 m to existing proxy edges.

The checker tests projected ground shapes against each other, the approach and the rectangle between P and both speakers. It does not certify a camera orbit, overhead canopy, animated sleeves, door travel, terrain sculpting or actual mesh bounds. The tightest conservative ground margin against existing scenery is 0.137 m in Lanternwood. Verify those post bases, then test the handover, tools, root arch and kneeling poses in the packet order. Phone benchmarks remain deferred until [8.8](build-plan.md).
