# Lot + resident placement specification — deliverable request for Codex

Serena 2026-12-27. Goal: precise specification Claude (or future Codex, interchangeable) can follow smoothly with minimal in-game moving/rework.

## Questions to resolve from repo/plan (do not guess)
1. Where should each reserved lot sit? (D-129 clearings in game/src/core/world.js SITES; site survey design/site-survey-reserved-clearings.md; planet R=15m)
2. Where should each resident be wired? Residents eventually interact with each other, so likely home/frequent spots, NOT strict boundaries. Confirm from design docs: home anchor, frequent spots, wander/interaction radius, schedule if any.
3. Interaction wiring: how residents meet (shared spots, paths, triggers), so placement supports it.

## Build order (Pilcrow proposal, Serena may adjust)
Gardener graduation (Moon Garden in), Lanternwood→Mothkeeper, Bakery→Mallow, Workshop→Bramble, Whispering Grove→Fern, Mushroom Hollow→Clover, Moonmirror→Wisp, Nettle's Gate→Nettle, Far Meadow→Peregrine, Railway→Cartographer. Juniper (orchard) in progress with Claude. Lot then resident unless no lot, then logical order.

## Deliverable
One precise spec document in repo: per lot — centre, radius/diameter, orientation, clearances, path connections, build footprint; per resident — home anchor, frequent spots, wander radius, interaction points, voice/dialogue wiring point, mesh/props reuse. Coordinates in game units, verified against world.js math, no overlaps, walk times. Flag anything plan leaves undecided for Serena instead of inventing.
