# P3-03G | Adaptive seating interaction and natural contact

**Founder review, 3 December 2026.** One authored Walk → Sit → seated Idle → Stand → Walk sequence resolves an initial **7.5 cm lateral offset and 12° yaw** over three backward steps. A **35 cm-deep, 25 cm-high** seat receives the doll. The left mitten settles first and leaves last. Both mittens sit just above the upper outer thighs through idle. The high-detail reference and both earlier supplementary trials passed their original file manifests before and after this experiment. The founder accepted those trials with their recorded qualifications and authorized this single follow-up. The adaptive result is submitted for review. [Accepted transition baseline](P3-03G-codex-transitions-and-seating.md) · [Consolidated P3-03G recommendation](P3-03G-consolidated-assessment.md)

## Setup and artistic result

I kept the low chair's height, width and rolled lip profile. I moved its lip 12 mm toward the character and its rear edge 58 mm back, increasing depth from 28 to 35 cm. This distinguishes depth from height. The rig starts 32 cm ahead of the aligned stance, offsets sideways and yaws toward the chair over three deliberately short backward steps. It departs facing straight ahead. Fixed floor targets for each stance permit the swing foot to turn and replant while the root turns between them. The two-link solve preserves the existing bone lengths.

The initial upper-arm adjustment put the hands close to their targets while the arms entered the torso. The first coarse pass found up to 632 whole-body triangle crossings. Moving the elbows and fitting the forearms separately cleared this pose family. A two-way surface check and separate arm timing keep the mittens against the *sides* of the lap, within the reach of the short arms. The upper body tips forward during transfer and settles into a slightly forward, asymmetric breathing posture. I used a small visible-contact tolerance to avoid pushing the rigid mitten surfaces into the skin. These motions represent a light rest; hand pressure and tissue compression were unmeasured.

The close sequence shows a quieter arrival and clearer release than the earlier hovering-hand seat. It also shows bunching at the inner hip and a flat-footed walking style. The chair alignment and large posture changes read at gameplay distance. The small difference in hand arrival time is much easier to judge up close. The private handback includes 12 chronological, frame-numbered stills in each of two sheets, the same 241 frames in each real-time MP4, and a matched native/reimport seated render. Close inspection uses a 2.18 m orthographic span and 59° azimuth at 448 × 480. Gameplay uses 4.4 m and 30° at 375 × 547, padded for video. The review movies use textured Blender Workbench. The matched still pair uses the packed material in Cycles.

## Full-sequence measurements

| Check | Result on the new fixture |
| --- | --- |
| Independent thigh contact | Left mitten within 2 mm on frames 89–154, right on 96–148. Left arrives 7 frames earlier and remains for 6 more frames on rising. During seated idle the two-way sampled gaps were 0.85–0.89 mm left and 0.85–1.00 mm right. Between 23 and 33 mitten vertices per side were within 2 mm. The nearest thigh normals pointed partly upward. |
| Body, cushion and ground | Zero nonadjacent whole-body triangle crossing pairs, zero rigid-chair hits, zero designated inner-hip or belly–thigh crossings on all 241 native frames. Cushion contact on frames 89–154 with maximum intrusion 0.252 mm. Maximum planted-sole point error in plan below 0.00023 mm and vertical error below 0.00014 mm, relative to the authored floor targets. |
| Clearance and compression | Minimum sampled belly-to-thigh vertex distance 38.11 mm. Hip region worst frame p99 edge stretch 1.7283× and p1 area retained 0.3243× or greater. Hip and knee reached 72.76° and 77.76°. Knee corrective weights changed by at most 0.246 per frame and seat compression by 0.331. A compressed inner fold remains visible. |
| Balance estimate | Minimum projected margin over the full sequence was 24.29 mm, during approach. Seated idle minimum was 58.03 mm versus 73.75 mm for the accepted low chair. The minimum remained positive during the weight transfers. The proxy uses a uniform-density body and a convex hull of foot/cushion contacts. Dynamic stability, friction and backrest support remain unverified. |

Contact uses two-way nearest vertex-to-opposing-triangle distance on designated hand and thigh patches. Full-body BVH checks exclude pairs sharing a welded vertex. Actual chair parts were tested at each frame, and the cushion depth was measured against its sloped top. Frame sampling at 24 fps leaves subframe collisions unmeasured. [Checks](../../../experiments/phase-3/gate-2/adaptive-seating/codex/check.py) · [Aggregate results](../../../experiments/phase-3/gate-2/adaptive-seating/codex/summary.json)

### Acceleration and braking

The comparison holds clip duration, frame rate and overall fore-aft travel fixed. The new approach additionally includes offset and yaw. I spread lateral weight transfer across each step and eased the forward/backward root travel independently of the swing foot. Values below are measured differences of sampled root positions in metres per second squared. They quantify how abruptly the body changes speed, including lateral travel.

| Motion phase | Accepted 25 cm peak | Adaptive peak | Adaptive RMS |
| --- | ---: | ---: | ---: |
| Approach | 15.60 | 3.67 | 1.87 |
| Sit down | 1.32 | 1.20 | 0.90 |
| Seated idle, stationary root | 0.00 | 0.00 | 0.00 |
| Stand | 1.32 | 1.29 | 0.95 |
| Departure | 15.60 | 3.61 | 1.84 |

The last approach frame advanced 0.95 mm versus 8.61 mm previously. The first departure step advanced 0.96 mm versus 8.61 mm. Root movement across the idle boundaries was zero. The clearest improvement is braking into and accelerating away from the aligned stance. Changes to stand-up acceleration were small. [Comparison method](../../../experiments/phase-3/gate-2/adaptive-seating/codex/summarize_adaptive.py)

## What transfers to another chair

| Reuse decision | Components and evidence |
| --- | --- |
| Reuse as offline authoring tools | Chair-local coordinates, per-foot stance targets and yaw, eased center travel, two-link leg rotations, seat-height fitting, bilateral knee correction, the seat-compression channel, baking and whole-body verification. The applied solve kept both soles planted on the deep-chair sequence. |
| Supply per fixture and approach | Seat height, front lip, usable depth, rear boundary, initial offset, heading and approach travel. Fit hip/knee flexion against the actual cushion. Width and lip profile were held fixed. Other profiles, armrests or obstructed approaches need their own geometry. |
| Keep animator-authored and reviewed | Choice of backsteps, step order and timing, upper-body anticipation, which hand leads, elbow spread, forearm swing, whether to brace or rest, gaze and breathing. The solver adjusts a forearm angle to a measured surface gap; these expressive and clearance choices are inputs. |
| Require evidence before generalizing | Replayed frame 121 using only the earlier 31 cm height, 28 cm depth and original lip position. Same recipe fitted hip/knee to 58.91°/63.91°, cushion gap to −0.252 mm and hand gaps to 0.864/0.866 mm. It nevertheless produced **326 whole-body crossing pairs**, including 214 forearm/pelvis, 27 forearm/thigh, 74 hand/thigh and 11 hand/pelvis under dominant-weight labels. This is a failure of the transferred arm path. It is a single held sensitivity test on a fresh copy. The accepted 31 cm animation retains its recorded result. |

The successful deep-chair sequence and failed transfer support a small furniture description for offline fitting. They do not establish an interaction system for arbitrary furniture or animation blending from arbitrary walk phases. End the seating experiment here. [Fixture parameters](../../../experiments/phase-3/gate-2/adaptive-seating/codex/config.py) · [Held test](../../../experiments/phase-3/gate-2/adaptive-seating/codex/held.json)

## Portability and preservation

Both character-only exports retained the accepted positions, normals, UVs, triangle indices, joint indices, weights, inverse bind matrices, three morph deltas and three image payloads. The continuous GLB has a 49-channel skeletal/morph clip. Reimported geometry differed from native by less than 0.000611 mm across 241 frames. The five independent actions contain the same channel types. Across 245 comparison samples the worst difference was below 0.000699 mm. At each of the four shared endpoints, the vertex jump was zero. A matched seated render had mean absolute RGB difference 0.00293 or less on an 8-bit scale. Engine playback and target-device performance remain open. [Independent action results](../../../experiments/phase-3/gate-2/adaptive-seating/codex/segmented.json) · [Payload comparison](../../../experiments/phase-3/gate-2/adaptive-seating/codex/payload.py)

| Private artifact | SHA-256 |
| --- | --- |
| sequence.blend | e6f5dedd23be15331eadba779a89611b6d9ccfd1713859aa699cdd4a0758a968 |
| sequence.glb | 7f93e4646d7cbce8ce5508ada1de581803327d5c13f075932203a0cda1ab8610 |
| segments.glb | 04696e1909cc29614bf50579d2f6d8187c7a4e20d7d587a6745520edb681e48b |

Reproduce from the integrated master in a fresh private directory using the handback recipe and the accepted low-chair samples for comparison. Blender 4.3.2, embedded Python 3.13.5, standalone Python 3.12.14, NumPy, SciPy, Pillow and FFmpeg. Only recipes and aggregate measurements accompany these reports on GitHub. The existing private-evaluation, publication and production-use qualifications apply. [Integrated rig identity](P3-03G-codex-integrated-rig.md) · [Assignment](P3-03G-diagnostic-assignment.md)

**Resources and stop point.** One author, one new full sequence and one held parameter-sensitivity check. Existing environment only, USD 0 incremental, zero Meshy credits, zero required founder tests. The initial active window ran about 01:23–01:27 UTC, followed by resumption at about 08:16 UTC. Allowing for packaging and handback, estimated active-window elapsed and assistant time are each under 23 minutes, active machine time under 16 minutes. These are overlapping wall-time estimates. The roughly 6 h 49 min interruption is excluded. The high-chair counterexample is retained as the boundary of transfer. Further seating polish is deferred.
