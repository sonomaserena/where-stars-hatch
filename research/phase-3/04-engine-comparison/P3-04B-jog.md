# P3-04B — The jog: authoring record

**Status:** accepted by the founder on December 5, 2026, after an iPhone run in each engine: pace about right, feet planted, walk–jog change smooth, nothing odd. The founder said "Go" on December 5, which authorized the [assignment](P3-04B-jog-assignment.md) as written.
**Branch:** `claude/hopeful-hamilton-7ljqh5`. Tools: Blender 4.3.2 (build hash `32f5fdce0a0a`) with its embedded Python 3.11.9, and standalone Python 3.13.18 for the GLB work.

## What was made

One new in-place clip, **Jog**, added beside Idle, Walk, Greeting and Sit. It is a light, springy run with a short flight phase between steps: a 0.5 s cycle (two steps), planted for a ground speed of 2.0 m/s at playback rate 1. At full stick a lap of the 44 m test planet takes about 22 s. The body leans forward 2°, the arms swing 30° with the elbows bent about 55°, and the head bobs about 2.7 cm. Nothing else in the doll changed: no new bones, no weight edits, no mesh edits, and every existing clip, material and texture is byte-identical.

The jog was posed procedurally rather than keyed by hand. The script plants each foot's ball on the ground and slides it back at exactly the ground speed while the foot is down, rolls the heel up around the ball before toe-off, and swings the foot forward on an eased curve with a lift. Two-bone leg IK turns those foot paths into thigh and shin rotations. The knee-volume shape keys follow the knee angle the same way the walk drives them. The parameters are saved on the action as `jog_parameters` and are listed in [author_jog.py](../../../experiments/phase-3/gate-2/planet-doll/jog/author_jog.py).

## Measured in Blender

From [verify_jog.py](../../../experiments/phase-3/gate-2/planet-doll/jog/verify_jog.py), run on the final master:

| Check | Result | Acceptance |
| --- | --- | --- |
| Ball of the planted foot, movement over the whole plant | 3.26 mm | under 10 mm |
| Heel, movement while flat | 0.68 mm | under 10 mm |
| Lowest point of the swinging foot's surface | 5.2 mm above ground | not below ground |
| Lowest vertex of the doll at every half-frame key | never below 0 mm | not below ground |
| Knee bend range | 37.4°–106.6° | (informative) |
| Loop seam, first key against last | 0 | seamless |

## Looked at

Cycles renders, reviewed frame by frame: [side view](P3-04B-evidence/jog-cycle-side.png), [three-quarter view](P3-04B-evidence/jog-cycle-three-quarter.png), and [Walk→Jog and Idle→Jog blends at 33% and 67%](P3-04B-evidence/jog-blends.png). It reads as a jog with a flight phase, the head stays level, and the blends pass through plausible in-between poses with no knee pops or twisted joints. Blends were rendered as both poses mixed at a weight, the way the engines crossfade.

## The corrective pass

The assignment allowed one authoring attempt and one corrective pass. The first attempt went through two rounds of numeric tuning inside its own script (the toe sank 16 mm and the knee bent 130° at first; the planted ball slid 10 mm until the sampling went to a key every quarter frame). It then passed every number but, on visual review, the trousers showed through the sweater hem at the hips. The corrective pass softened the landing (peak thigh flex 61° → 43°) and cut the forward lean from 7° to 2°. A side-by-side test showed the lean was the main cause.

**Residual:** at peak knee lift a small hem clash can still show for a frame. The walk shows a smaller version of the same thing, so it is pre-existing in the garment fit, not new to the jog. Fixing it would need a garment or weight edit, which the assignment excludes.

## Export: checked byte for byte

Rather than re-export the whole doll from Blender, which would change bytes everywhere, the jog was sampled from the master and spliced into a copy of the frozen GLB.

1. [sample_clip.py](../../../experiments/phase-3/gate-2/planet-doll/jog/sample_clip.py) samples a clip into glTF node values. Run on Walk, it reproduces the frozen GLB's Walk channels to within 1.8 × 10⁻⁷ for every bone and exactly for the morph weights ([compare_walk.py](../../../experiments/phase-3/gate-2/planet-doll/jog/compare_walk.py)). One detail mattered: the exporter writes 0 for shape keys a clip does not key, not the master's resting value (Sit rests at 1.0 in the master).
2. [splice_jog.py](../../../experiments/phase-3/gate-2/planet-doll/jog/splice_jog.py) adds Jog to a copy of the frozen doll: 53 channels (translation, rotation and scale for 16 bones, plus morph weights for 5 meshes), 49 samples from frame 1 to 13 at quarter frames, LINEAR, 37,436 bytes. New data is appended to the end of the binary chunk and the end of the accessor, buffer view and animation lists, so no existing index moves. The script strips its additions back out and confirms the original JSON returns exactly (apart from the buffer length), and that the frozen binary is an exact prefix of the new one.
3. [light-doll.py](../../../experiments/phase-3/gate-2/planet-doll/light-doll.py) made the phone copy. Its input check now accepts the frozen doll or this one recorded candidate, by hash. Re-run on the frozen doll, it reproduces the existing light copy byte for byte, so the tool is deterministic. The jog light copy's existing buffer views are byte-identical to the old light copy's, and its JSON differs only by the additions.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `assets/doll/h-dressed-jog.blend` (new master, from a fresh copy of `h-dressed-finished.blend`) | 71,354,225 | `2ee96bddc46bab491abc9009312e84cbaaf673773aff2ce0ffa5ad7838c432ae` |
| `assets/doll/h-doll-jog.glb` (candidate game file) | 49,954,748 | `dfce9343f318a879f98e94c48d51bafc7f90731b9dbec7ef1a7df65aa20a3277` |
| `assets/doll/h-doll-jog-light.glb` (phone copy) | 13,284,672 | `160df0303c09aae9e3d39cb296f4d92ec20b574a77d0c5af50ef1d566ad5f010` |

The input master was verified before copying (`f2513409…8ace6`). The frozen `h-doll.glb` and `h-doll-light.glb` are untouched.

## In the planet test

Both engines get the jog the same way, from the shared harness:

- A gentle push on the stick walks. Pushing past 75% starts the jog, which holds until the push drops below 65%, so the gait doesn't flicker at the boundary.
- Speed eases toward its target over about a quarter second, in step with the clip crossfade (0.25 s in PlayCanvas, Babylon.js's blending at 0.08 a frame).
- The jog's playback rate always follows the actual speed (rate = speed ÷ 2.0 m/s), so its planted feet hold still at any push. At full stick that's 2.0 m/s and rate 1.
- Keyboard input and the 30-second timed test run at full push, so both jog. The wandering dolls on the Busy planet keep walking.
- The results card adds a Gaits line (time, distance and average speed in each gait) and puts the feel questions at the top of the card.

**Checked headless, in Chromium (software rendering, 3–8 fps):** in both engines and both variants, full stick gives the Jog clip at rate 1.0 and 2.0 m/s, half stick drops to Walk, release goes to Idle, and a second full push returns to the jog. No page errors. [Screenshots from the side](P3-04B-evidence/jog-in-engines.png) show the jog pose playing correctly in both. **Not measured:** foot slide in the engines themselves, and the blends' look at a real frame rate. Software rendering is too slow to judge either; the founder's run is the check.

**Published:** artifact `8315fdc5-e859-4836-b599-aeb4f0ecf52b`, version `1796450907-ce21`, build `planet-784ff7c7e3`, page SHA-256 `6a649f67d06bfbc0aec9d999b472997346a5a118c73c02c112c76f2eca27a0fd`, 14,669,489 bytes. The menu leads with the jog (PlayCanvas first, then Babylon.js), with Busy planet below it.

## What the founder is asked

Jog a lap in each engine with the stick held all the way, then play with walking and jogging, and say: does the pace feel right; do his feet look planted; did the change between walk and jog look smooth; anything else odd.

## Founder run, December 5, 2026

The founder ran build `planet-784ff7c7e3` on iPhone (iOS 18.7, in the Claude app, 375 × 571 at 2×), PlayCanvas first, one doll each, and sent screenshots of both results cards.

| | PlayCanvas 2.24.2 | Babylon.js 9.38.0 |
| --- | ---: | ---: |
| 30-second test, average | 48.2 fps | 37.2 fps |
| Typical frame | 21.0 ms | 24.0 ms |
| Slowest 5% | 26.0 ms | 35.0 ms |
| Worst frame | 62 ms | 990 ms |
| Frames slower than 30 fps | 0.1% | 6.1% |
| Draw calls per frame | 9 | 16 |
| Doll prepared in engine | 1,551 ms | 803 ms |
| Page open to first picture | 12,171 ms | 14,135 ms |
| Jogging | 43 s, 84 m (1.9 m/s) | 15 s, 30 m (2.0 m/s) |
| Walking | 8 s, 4 m (0.5 m/s) | 0 s |
| Errors | none | none |

The founder's answers, in their words:

1. Pace: "About right".
2. Feet: "Planted".
3. Walk–jog change: "Yes" (smooth).
4. Anything else: "No, looks good."

This is founder acceptance of the jog for this test scope. Observations, not further claims:

- The jog speeds on the cards (1.9–2.0 m/s) match the design speed. PlayCanvas reads 1.9 because the average includes the quarter-second speed-ups.
- In Babylon.js the founder did not walk at all, so the walk–jog change was seen in PlayCanvas only. The founder's "smooth" answer covers what they saw.
- Babylon.js had one 990 ms frame during the timed test. The founder noticed no stutter. Its cause is unmeasured; a one-off hitch like this has not appeared in earlier Babylon.js runs at this size, and nothing else on the card points to it.
- Both engines ran a little slower than in P3-04A (PlayCanvas 51.5–54.1 fps then, Babylon.js 39.8–47.1). The timed test now jogs instead of walks, so the doll covers more ground in the same 12 s and more of the planet passes the camera. The comparison is therefore not exact. The ordering is unchanged: PlayCanvas steadier, Babylon.js faster to prepare the doll.

## Limits and what's next

- The candidate is a test file for this comparison. It is not accepted as a production asset, and the frozen doll stays the reference.
- No spending, no Meshy, no new services were used.
- The hem clash at peak knee lift belongs with the garment fit, outside this assignment.
