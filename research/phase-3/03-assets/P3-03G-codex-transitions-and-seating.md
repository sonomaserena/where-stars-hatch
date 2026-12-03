# P3-03G — Animation transitions and seating adaptability

**Experimental handback, December 2–3, 2026 UTC.** The accepted rig can back up to a chair, sit, settle into a breathing idle, stand and walk away on both tested seat heights. The two fitted sequences and their five-clip exports preserve the original surface. The higher chair gives the hips more room but leaves less estimated balance margin in seated idle. These are two authored contact solutions; adapting to an arbitrary seat or incoming gait remains open.

The founder conditionally accepted the integrated rig as the high-detail editable motion reference and authorized this follow-up. The branch starts at the accepted report commit. Both Blender builds opened the accepted file as input and saved to new private directories. The original master, GLB, recipe, captures and measurements remain at their original locations. The original package checksum register was checked before and after the work. Existing Meshy private-evaluation and public-delivery qualifications apply. [Accepted reference](https://github.com/sonomaserena/where-stars-hatch/blob/e649e958df7897abb64db6d1ff292b3bdbbf49e7/research/phase-3/03-assets/P3-03G-codex-integrated-rig.md)

## Motion design

I kept the existing 25 cm chair and chose **31 cm** for a second, 24% higher seat. The second fixture keeps the same cushion depth, width and rolled front lip. Its legs are longer, and the cushion and back move up together. The character faces forward and takes three backward positioning steps over 0.32 m, then walks forward after standing. This tests braking and reversing travel without adding turn-in-place behavior.

Both sequences run through 241 keyed poses at 24 fps. The four shared action boundaries are frames 61, 97, 145 and 181. Endpoints are shared by adjacent actions. The root, ankles and chair stay in one world coordinate system. World-space sole targets determine foot swing and stance, with sagittal and lateral leg rotations baked to standard joints. The hip angle was fitted to the actual cushion profile; the knees, root compensation and three accepted morph targets follow the fitted motion. The seat shape weight is reduced on the higher chair. No new body geometry, rig architecture or shape target was required. [Authoring recipe](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/sequence.py) · [Chair profile measurement](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/contact_geometry.py)

An initial every-fourth-frame probe placed the uniform-density center projection up to 41.9 mm outside the estimated support area on the low-chair sequence and 20.8 mm outside on the high-chair sequence. I increased transfer toward the stance foot, changed the torso counter-motion, and kept the trunk forward until the seat carried the body. Stand begins with a forward lean before knee extension. I checked the revised sequences at every authored frame.

## Measured results

| Final measure | 25 cm chair | 31 cm chair |
| --- | ---: | ---: |
| Seated hip flexion / knee flexion | 74.0° / 79.0° | 58.9° / 63.9° |
| Cushion contact, inclusive local frames | 88–154 | 88–154 |
| Maximum measured cushion intrusion | 0.249 mm | 0.256 mm |
| Maximum body self-crossings / hard chair crossings | 0 / 0 | 0 / 0 |
| Minimum projected support margin across sequence | 22.6 mm, approach | 10.2 mm, seated idle |
| Lowest anterior belly–upper thigh sampled vertex gap | 36.9 mm | 50.6 mm |
| Inner-hip crossing pairs / belly-to-thigh crossing pairs | 0 / 0 | 0 / 0 |
| Seated descent worst hip p99 edge ratio / lowest p1 area ratio | 1.673 / 0.311 | 1.579 / 0.469 |
| Maximum planted sole horizontal tracking error | <0.00018 mm | <0.00018 mm |
| Maximum planted sole vertical error | <0.00012 mm | <0.00012 mm |

The cushion carries continuous measured contact for 67 frames, through idle and into the stand. Seat depth is measured by clipping triangles against the actual sloping top profile. Other chair parts were tested for triangle intersection. Foot tracking uses the centroid of each rest sole’s lowest 5 mm of vertices in plan and its minimum height for the floor check. Distortion statistics compare the original hip region with its posed triangles. The deeper bend leaves some visibly bunched shading in the close inspection view. A zero crossing count does not establish zero compression. [Frame-by-frame checks](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/frame-checks.csv) · [Measurement implementation](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/check.py)

The balance measure projects the centroid of the closed, uniformly dense body onto a convex hull of near-floor vertices and approximate cushion contact locations. Positive distance is inside that estimated support polygon. The low chair’s smallest seated-idle margin was 73.8 mm; on the higher chair it was 10.2 mm. Mass distribution, chair pressure, friction and accelerations were not modeled. The belly gap is a vertex-to-vertex estimate between specified surface regions, complemented by triangle crossing checks; it is not the minimum separation of every possible surface pair. Measurements are sampled at 24 fps.

## Posture and transition quality

The accepted pose held the forearms high and fairly symmetrically in front of the belly. The trial brings the elbows closer to the sides, gives them slightly different flexion, and adds small upper-spine, head and forearm movements during seated idle. In matched 25 cm views the sampled hand region sits **84 mm lower**. The smile, head profile, belly and mitten proportions remain recognizable. The result reads as a quieter seated pause. The hands still hover; this is not a lap-supported rest or a backrest-supported pose. The high-seat character looks more perched in profile. The privately supplied matched posture sheet includes the accepted pose alongside both new ones.

All three corrective weights agree at the four joins. Across their adjacent frames, the largest corrective-weight change at a join was zero. Within the transfer the seat corrective changes by up to 0.327 in one frame on the low chair and 0.171 on the higher chair. The knee corrections change by up to 0.242 per frame. They ease across keyed samples and unload before walking. The low-chair inner fold remains the most demanding region during descent and rise.

Root position is continuous at the four authored joins. At the end of approach, the root travels 8.61 mm in the preceding frame and at most 0.13 mm in the next. The stand-to-walk join reverses that braking pattern. The largest root step anywhere is 43.1 mm or less, during lateral walking weight transfer. The seated idle and stand share a stationary root at their boundary. The clip comparison demonstrates position continuity; the brisk lateral shift and change in speed at braking remain visible gait-polish opportunities. The two sequences use a common origin and prescribed foot targets. Blending from an arbitrary walk phase, facing or chair position is untested.

## Portable playback, preservation and private handback

Each chair has a saved private Blender scene, a single continuous GLB and a GLB with five independently selectable actions. I reimported both versions. The segmented actions carry both skeletal and morph channels and preserve the shared world origin. Testing each clip separately avoids attributing a continuous movie’s smoothness to an unverified clip handoff. [Segment export and comparison](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/segment.py)

| Reimport test | 25 cm | 31 cm |
| --- | ---: | ---: |
| Maximum vertex error against native, continuous GLB, all 241 frames | <0.00058 mm | <0.00053 mm |
| Maximum vertex error, independently selected clips, 245 samples including shared endpoints | <0.00060 mm | <0.00060 mm |
| Maximum vertex jump at the four separate-clip joins | 0 mm | 0 mm |
| Native vs reimport render, first frame after cushion release, mean absolute 8-bit RGB difference | 0.00325 or less | 0.00342 or less |

The position, normal, UV, joint-index, weight, triangle, inverse-bind and three morph-position payloads in both continuous exports matched the accepted GLB. All embedded map payloads matched as well. The original master and distributed GLB retain SHA-256 `5633f17f90ddacc4c1d5836b2aa900d7d11113cf4065015e058b43718529c8ff` and `c81b6e7ade2a6dc4f61669b042ebd70e1be335f35b4d25d6d607670f2bef1211`. [Payload check](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/payload.py) · [Matched visual check](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/view_parity.py)

Private real-time previews show every frame at 24 fps from two fixed orthographic cameras. The close view uses a 2.18 m span at 59° and 448 × 480. The gameplay view uses a 4.4 m span at 30° and 375 × 547, padded by one pixel per odd dimension for video compatibility. Synchronized comparison videos keep each chair’s picture at its rendered size. The videos use textured Blender Workbench lighting; Cycles stills show the posture and reimport comparisons with the packed material. These are offline animation previews, not device performance tests. [Preview settings](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/preview.py) · [Video verification](../../../experiments/phase-3/gate-2/hybrid-transitions/codex/encode.py)

**Recommended next decision.** Retain the accepted rig and these two motion trials. Before treating seating as reusable, test a modestly offset approach or a different seat depth, with independent hand-to-lap contact and enough time for the hips to decelerate. That would challenge foot placement, the high-chair support margin and hand relaxation without changing the original sculpt. No master freeze, runtime optimization, engine work or final pipeline selection was undertaken.

**Effort and limits.** One author, two chair heights, one balance/timing revision, one complete sequence and one segmented export per height. Work began around 22:09 UTC on December 2. A usage interruption separated the first build/probe from resumption around 23:54 UTC. Conservative bounds across active windows through packaging are 20 assistant minutes and 17 active-machine minutes, overlapping wall-time estimates. The approximately 100-minute inactive interval is excluded. Existing Blender 4.3.2, Python/NumPy/SciPy, Pillow and FFmpeg were used locally. USD 0 incremental, zero Meshy credits and no founder tests. The private handback contains the scenes, GLBs, previews, measurements, recipe and checksums. GitHub holds the report, scripts and aggregate frame checks only.
