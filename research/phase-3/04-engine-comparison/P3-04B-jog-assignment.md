# P3-04B — A jog cycle for the planet doll (assignment, held)

**Status:** drafted December 4, 2026, and held. Nothing in it starts until the founder says go. It is a separately authorized Blender assignment under the [Blender safeguards](../../../AGENTS.md#blender-specific-safeguards) and the [accepted Blender readiness qualifications](../01-technical-readiness/claude-code-blender/accepted-closeout.md).
**Why:** the founder wants the brisk pace of the earlier prototype, about two body heights a second ([D-008](../../../design/decisions.md)). The doll's only travel clip is a slow walk. Played at 2.8 times its rate it reaches about 1 m/s, with visible foot slide, and the founder confirmed after the third run that a brisk walk or run is the next step for movement ([P3-04A](P3-04A-planet-doll.md)).

## What to make

One new in-place jog for the doll: a light, springy, skipping-tinged run that reads as eager and happy rather than athletic, at a ground speed of about 2 to 2.5 m/s, so a lap of the 7 m test planet takes about 20 s. Feet should plant without sliding at that speed. Arms swing loosely and the head stays fairly level, so the camera doesn't bob. It must blend cleanly from and back to the existing Idle and Walk, both ways, in about 0.25 s.

The existing clips, rig, mesh, materials and textures stay unchanged. The jog is added beside them.

## Inputs and custody

- Frozen doll: `h-doll.glb`, 49,905,296 bytes, SHA-256 `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5`. It is never modified.
- Its source is `h-dressed-finished.blend`, 70,735,089 bytes, SHA-256 `f25134095fd8c9d60cc3085062749fffe9af76712f1c1703bbfe69c1edf8ace6`, from the P3-03H finishing pass (branch `research/p3-03h-modular-appearance`, `afa3fa5`). Author on a fresh copy of it. If the private files are missing, rebuild them first as described in the [handoff](handoff.md).
- All private files stay in private storage. Only scripts, measurements, hashes and the report go into Git.

## Work

1. Verify Blender build, embedded Python and standalone Python, recorded separately, and the input hashes. Stop if they don't match.
2. Work on a fresh copy. Author the jog as a new action on the existing rig. No new bones, no weight changes and no mesh edits.
3. Measure stride length and cycle time, and set the ground speed from them, so that foot contact holds still within 1 cm over the plant phase.
4. Check the full cycle and both blends (Walk to Jog, Jog to Walk, Idle to Jog) for knee pops, hand and sleeve intersections, hair attachment, and the garment hem. Review frame captures as well as numbers.
5. Export a new candidate GLB with the jog added. Confirm that every other clip, the geometry and the materials are byte-identical to the frozen doll in the JSON and buffer views, apart from the new animation data. Record its hash. Make a new light copy with `light-doll.py`; the script's frozen-hash check is updated only for the new, recorded candidate.
6. Put the jog into the planet doll test in both engines identically: Walk at low stick, Jog at full stick, with ground speed tied to the clip. Republish the private page. The founder walks a lap in each engine and says whether the pace feels right.

## Limits and stopping

No spending, no Meshy credits, no new services and no production adoption. One authoring attempt with one corrective pass. Stop and report if the rig can't reach a convincing jog without weight or mesh changes, which would need its own decision. The founder's verdict on the pace is the acceptance test. Gate 2 stays open whatever the result.
