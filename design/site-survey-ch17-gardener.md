# CH-17 The Gardener — pre-graduation site survey

> **Checked by Claude at Serena's request, December 26, 2026.** The garden's measurements are right. These points aren't, and [the handoff](handoff-ch17-gardener.md) replaces "What's left":
>
> - **She's within the resident limit already.** Like for like, 311,341 triangles against the Angler's 335,877 in the game. The page's 355,000 also counts skin fibres and scenery.
> - **The Moon Garden comparison mixes two counts.** The drop from 275,000 was the bed alone, which went to about 54,000. The 142,000 is the bed with the cottage and meadow, and no people.
> - **The rig is done:** 33 bones and eight clips, on `lookdev-pbr`.
> - **Kneel and sit don't map straight onto the garden's spots.** The hands would be inside the stones and the feet in the soil.
> - **The master to work from** is `joined-r02` and the finished `experiments/felt-gardener/gardener.glb`.
> - **The props are uncoloured shapes** with no size settled.

Surveyed by Pilcrow (Muse), 2026-12-26. Serena approved the gardener look-dev Round 1 on iPhone ("she's lovely"); Pilcrow inspected the look-dev page the same day: reads clearly, no missing textures/holes/clipping standing or kneeling, Pleased expression works. Minor: speckled fuzzy fringe on hair/scarf edges, large soft shadow.

## Triangle / file-size audit
- Look-dev page: ~355k triangles, 45 draws (Claude reported ~365k, 36-51 draws at iPhone size; 460k/61 with player beside). Browser check ran 2 fps in cloud Chromium — environment, not proof of phone perf, but the count is the warning.
- For scale: Moon Garden in game is ~142k triangles total scene (spring) and needed a decimation pass from 275k before graduating. The gardener alone is ~2.5x that whole scene. She cannot graduate at look-dev density; decimation/reduction to the resident budget is required, same process as other residents. Master mesh: assets/gardener/joined/CH-GARDENER-joined-r01.glb (5.6 MB).
- Props exist, do not rebuild: trowel assets/gardener/props/CH-17-trowel-r01.glb, Meshy watering can 01a2a3a0-7a9f, seed tray 01a2a3ad-c104. Grip hookup still to do.

## Placement (Moon Garden, LM-01, D-144)
- No new lot/clearing: home is the built Moon Garden, centre 10.1 m from cottage centre (moonGarden.js SITE [-6.70, 7.60]).
- Garden radii: solid stones 2.12 m, kneel spots 2.43 m, walking room 3.35 m, bench sit 1.77 m at 0.6 m seat height. SPOTS.sit/kneel/swing/hatchling already defined; bench sittable interaction done 2026-12-26.
- Gardener poses map onto existing spots: kneel at plot (kneel), stand outside rim (room ring), sit on bench (sit). No coordinate changes needed; Claude wires her to those spots at graduation.
- Serena noted the garden feels a little close to the cottage and declined moving it; do not crowd the cottage side further.

## What's left
1. Decimate/reduce to resident triangle budget, verify silhouette/expressions survive at Wander distance.
2. Rig/articulation hookup (16 shared doll bones + thumb/fingers/grip per asset-record), kneel/crouch motion test.
3. Graduate into game/ at Moon Garden spots above; iPhone frame-rate check.
4. Props: trowel, watering can, seed tray grip/toggles.
5. Record Serena's approval wherever approvals live (asset-record gates geometry/articulation/runtime were pending/outdated; she had seen the mesh and approved the look 2026-12-26).
