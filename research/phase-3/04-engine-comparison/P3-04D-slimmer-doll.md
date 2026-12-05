# P3-04D — A slimmer doll (issue #7)

**Status:** accepted by the founder on December 5, 2026, as the test doll for later comparisons: they saw no difference from the doll as now. Closed. The half-weight doll is a test asset, not a production one; issue #7's production questions stay open.
**Authority:** after the jog was accepted, the founder said "Go" with nothing else queued. [Issue #7](https://github.com/sonomaserena/where-stars-hatch/issues/7) was written as a reminder to come back to slimming "once the engine comparison's phone tests are done", and the Busy planet ([P3-04C](P3-04C-busy-planet.md)) pointed at the doll's weight as what holds three dolls well under 60 fps. This work takes "Go" as the go-ahead for the approach the issue proposes: slimmer candidates made on copies, never touching a master, shown beside the current doll, and judged by the founder by eye. It is reversible, uses no spending or services, and changes nothing that ships.
**Branch:** `claude/hopeful-hamilton-7ljqh5`. Tools: Blender 4.3.2 (hash `32f5fdce0a0a`) with embedded Python 3.11.9; standalone Python 3.13.18.

## Where the weight is

The full doll has 195,675 triangles. By the bone that mostly moves them, the body's 107,140 split as head 57,917, feet 17,101, hands 10,900, forearms 9,172, and everything under the clothes about 12,000. The sweater has 28,989, the trousers 16,234 and the hair 43,312 (coil clusters 33,640, coiled mass 9,672). In the phone copy the textures are already small (4.6 MB of 13.3 MB), so the geometry is now most of the file.

**Hidden-surface removal was tried first and set aside.** [visibility.py](../../../experiments/phase-3/gate-2/planet-doll/slim/visibility.py) traced every triangle from 118 cameras (close and far, from 20° below the horizon to straight above) in 23 poses across all five clips. Only about 10% of the doll was never seen: 2,308 body triangles, about 16,500 in the clothes and hair. That's a quick pass, conservative because its lowest cameras look up under the hem. Even a stricter camera set wouldn't make this the main lever, so nothing was cut on this basis.

## The candidates

[decimate.py](../../../experiments/phase-3/gate-2/planet-doll/slim/decimate.py) thins each mesh by edge collapse on a copy of the jog master (`h-dressed-jog.blend`). Blender's edit-mode collapse carries the shape keys, skin weights and UVs along with each collapse. All seven shape keys survive with their original reach (blink 76 mm, sit 47 mm, knee volume 14 mm). The face is protected: inside a 0.28 m region round the front of the head, collapsing is made so costly that it effectively doesn't happen, which keeps the eyes, lids, smile and painted features at full detail. No bone, weight paint, material or texture was touched.

| | Triangles | Share | Plan |
| --- | ---: | ---: | --- |
| Now | 195,675 | 100% | — |
| **Half** | **101,974** | **52%** | body, sweater, trousers 0.5; collar, turn-ups, hair coils 0.6; coiled mass 0.5 ([plan-half.json](../../../experiments/phase-3/gate-2/planet-doll/slim/plan-half.json)) |
| Third | 67,633 | 35% | body 0.3; sweater, trousers, coiled mass 0.35; collar, turn-ups 0.5; hair coils 0.45 ([plan-third.json](../../../experiments/phase-3/gate-2/planet-doll/slim/plan-third.json)) |

## Looked at

Cycles renders with the planet test's camera (50° vertical field of view, the founder's iPhone screen at 2×), from [render_compare.py](../../../experiments/phase-3/gate-2/planet-doll/slim/render_compare.py):

- [The walking camera at phone size](P3-04D-evidence/phone-view.png): all three look the same.
- [The Closer view](P3-04D-evidence/closer.png) and [a face close-up nearer than the game goes](P3-04D-evidence/face-close-up.png): the face is identical in all three. Half matches Now everywhere I could find. In Third the hair coils turn a little chunkier and more angular, and a faint dark crease appears at the hairline.
- [Jogging, from the side](P3-04D-evidence/jog-side.png) and [the trousers close](P3-04D-evidence/third-poke-through.png): in Third, specks of skin poke through the trousers and by a sleeve, because the thinned body under the clothes swells out past the cloth. Half shows none beyond what Now already has.

**Decision:** Half goes to the phone; Third is set aside. Third trips two of the founder's protected points (the hair coils, and a messy look up close). Protecting the body under the clothes would fix the poke-through, but it would push the thinning onto the hands, feet and head, the parts on show. A deeper cut would be a new, separate attempt.

## The files: built so only the geometry changes

1. **Control.** The recorded P3-03H export ([h_export.py](../../../experiments/phase-3/gate-2/planet-doll/slim/h_export.py)), run on `h-dressed-finished.blend`, reproduces the frozen `h-doll.glb` byte for byte. So the export path is known-good.
2. **Export and transplant.** The thinned master is exported the same way. [transplant.py](../../../experiments/phase-3/gate-2/planet-doll/slim/transplant.py) moves only its mesh primitives into a copy of `h-doll-jog.glb` and drops the unused data. It checks that the node names, skin joints, mesh layout and morph target names match, and that every clip's samples (including the spliced Jog), the bind matrices and every image are byte-identical to the base.
3. **Reproducible.** Re-running the decimation on a fresh copy of the jog master and exporting again gives the same export bytes (`30336fbd…3174` both times).
4. **Light copy.** `light-doll.py` makes the phone copy; its input check now also accepts the recorded half candidate. The light copy's images are byte-identical to the current light copy's.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `assets/doll/h-dressed-slim-half.blend` (candidate master) | 59,288,005 | `2e8076f774ae9a5b85319e70c88956bc3160427887d803f124c0d4d9f4a51e93` |
| `assets/doll/h-doll-slim-half.glb` (candidate game file) | 46,247,088 | `e49837c7211149278c9af7ea0ed30fd03206dba9db6c913c2aee6e6d328560fc` |
| `assets/doll/h-doll-slim-half-light.glb` (phone copy) | 9,577,028 | `f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2` |

The Third candidate is not kept in `assets/doll`. It is reproducible from its plan and the scripts. Its game file was 44,852,448 bytes, SHA-256 `ab27ee14383081d69a8d3aad67c03187122ff4d5b53b0c3c67289b4797ffbbcd`, and its phone copy 8,182,388 bytes, `179b371c…ce7a`.

## The test page

To compare before and after in one sitting, the page now carries both dolls. Two full dolls wouldn't fit the host's 16 MiB page limit, so three changes went into packing, all in `build.mjs` and checked in the browser:

- The texture images are identical in both dolls, so they travel once and are put back into each doll.
- The rest of each doll is byte-shuffled before gzip, about 12% smaller.
- Everything is encoded in base85 instead of base64, with an alphabet that contains no `<`.

The reassembled doll's SHA-256 is checked against the recorded file and shown on the results card. The page is 16,254,438 bytes.

The menu offers the Busy planet with the slimmer doll and with the doll as now, in both engines, plus a calm one-doll pair in PlayCanvas. The suggested order is PlayCanvas slimmer, PlayCanvas as now, Babylon.js slimmer, Babylon.js as now. The results card names the doll, and the questions sit at the top of the card.

**Checked headless (Chromium, software rendering):** all five menu combinations load. Every doll matches its recorded file. Jog, walk and idle switch as they should, and there are no page errors. Three dolls come to 435,014 triangles in the scene with the slimmer doll, against 716,117 as now. [The Closer view in the engines](P3-04D-evidence/in-engine-closer.png) shows the slimmer and current doll looking alike in PlayCanvas. **Not measured:** frame rates on the phone, which is what the founder's runs are for.

**Published:** artifact `8315fdc5-e859-4836-b599-aeb4f0ecf52b`, version `1796457311-57ea`, build `planet-ae9e333378`, page SHA-256 `6d8374909111003a664cb996691386f3525fb3e89eba87dbd792c812e646c3b4`.

## What the founder is asked

Four runs, each a close look and the 30-second test, then: does the slimmer doll look any different from the doll as now, and where; did one feel smoother; anything else, including a warm phone.

## Founder run, December 5, 2026

The founder ran build `planet-ae9e333378` on iPhone (iOS 18.7, in the Claude app, 375 × 571 at 2×), early on December 6 local time, and sent the results cards for the two slimmer-doll runs on the Busy planet. They didn't send cards for the doll-as-now runs.

| Busy planet, slimmer doll | PlayCanvas 2.24.2 | Babylon.js 9.38.0 |
| --- | ---: | ---: |
| 30-second test, average | 55.9 fps | 47.4 fps |
| Typical frame | 17.0 ms | 21.0 ms |
| Slowest 5% | 21.0 ms | 26.0 ms |
| Worst frame | 24 ms | 56 ms |
| Frames slower than 30 fps | 0.0% | 0.1% |
| Draw calls per frame | 38 | 30 |
| Doll prepared in engine | 1,623 ms | 484 ms |
| Page open to first picture | 12,107 ms | 20,609 ms |
| Jogging / walking | 39 s, 77 m / 4 s, 2 m | 14 s, 27 m / 4 s, 2 m |
| Doll file check | matches the recorded file | matches the recorded file |
| Errors | none | none |

The founder's answers, in their words:

1. Looks different? "No the slimmer doll doesn't look any different at all as far as I can tell".
2. Smoother? "Not that I really noticed".
3. Anything else? "No. My phone is always warm so it may not have been from this but idk".

**Acceptance.** On the founder's word the slimmer doll looks the same, and no problems were seen. That is acceptance of the half-weight doll as the test doll for this comparison's later pages.

**How much faster.** With no doll-as-now cards from the same build, there is no same-session before-and-after. The nearest comparisons are inferences, not controlled measurements:

- Against the P3-04C Busy run with the doll as now (December 4, walking test), PlayCanvas went from 39.4 to 55.9 fps and from 3.5% to 0.0% slow frames. Babylon.js went from 35.1 to 47.4 fps and from 13.0% to 0.1%, with its worst frame down from 142 ms to 56 ms.
- Three slimmer dolls on the Busy planet ran faster than one doll as now on the plain planet in the jog round a few hours earlier (PlayCanvas 48.2, Babylon.js 37.2 fps).
- The timed test, the build and the phone's state (battery at about 20%) differ between runs, so the size of the gain is uncertain. Its direction is consistent across every comparison and both engines.

The founder not noticing a smoothness difference fits frame rates that were already smooth in PlayCanvas before.

**Remaining measurement, not blocking:** a same-build pair of doll-as-now cards would give a clean before-and-after if anyone needs the exact gain. The page still offers it.

**Engine ordering.** Unchanged and reinforced: PlayCanvas was steadier again (0.0% slow frames, worst 24 ms), and Babylon.js prepared the dolls faster again (484 ms against 1,623 ms).

## Limits

- The half candidate is a test file. It is not accepted for production, and the frozen doll stays the reference.
- Texture size for production (the issue's GPU-memory concern) is not addressed here. The light copy's textures are the D-007 test measure.
- A lighter gameplay version plus a richer close-up version, which the issue mentions, was not attempted.
- No spending, no Meshy, no new services.
