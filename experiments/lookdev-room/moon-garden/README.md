# Moon Garden · LM-01, Round 1

[Owner review](https://wsh-lookdev-room.neptune-archives.workers.dev/moon-garden/) · [Hero](../../../concept-art/places/LM-01-moon-garden.png) · [Proportions](../../../concept-art/places/LM-01-supplement-r01.png) · [Joins](../../../concept-art/places/LM-01-supplement-r01-page-2.png) · [States](../../../concept-art/places/LM-01-supplement-r01-page-3.png)

Crosswalk c4tgwp, brief rr25nw. The R01 supplement (source 18cb53d, accepted sheets at 03d55343) governs the low twelve-piece collar, moss skirt, tucked spokes, open sandstone seat, inward arched bench and five-petal wool flowers. The east side now uses the actual ARC-001 exterior, Starpost and seasonal planting. The house hides when the camera would pass through it.

Drag to orbit, pinch or scroll to zoom. Choose a view to reframe. Garden restores a mixed preset. Growth isolates a stage across occupied plots, populating an empty garden for inspection. Open bud plays once and returns to Still in bloom. The sample Moon signs in garden.js are fixed test fixtures. Both flowers on a fork use their planting colour. No clock, save data or gameplay hooks are active. The exported anchors use metres, +X east and +Y up.

Open the private room first on a new device and choose **Moon Garden**. From experiments/lookdev-room run `bash build.sh` with the room dependencies installed. Serve dist over HTTP and visit /moon-garden/. The build runs the garden checks. The room provides the shared PBR maps, felt, lighting, Starpost and cottage material recipes. The checked-in exterior and decoder can be regenerated with `python3 exterior.py` here in a clone containing 2158bdce. No game integration.

## Review measurements

The approved 9ac3d31a Hero submitted 697,094 triangles in 101 calls. The founder reported 33–41 fps in demanding views on iPhone. This pass trims stone, wood, rope and plant tessellation, blends mounds into the soil mesh and softens ivory felt. The arch, moss, painted grain, twists and state controls retain the approved design.

Chromium software WebGL, touch enabled, 390 × 844, Nearly Full at rest in spring morning unless noted. Each pair is submitted triangles / draw calls including shadows. The LM counter tracks the garden primitives and instance counts. The remainder includes cottage, meadow, path and any scale figures. Device fps needs a fresh iPhone Safari check during motion.

| Camera | LM-01 | Other | Total |
|---|---:|---:|---:|
| Hero | 274,912 / 53 | 208,692 / 44 | 483,604 / 97 |
| Macro join | 274,912 / 53 | 169,843 / 29 | 444,755 / 82 |
| Plot | 274,912 / 53 | 173,200 / 34 | 448,112 / 87 |
| Behind Bench | 274,912 / 53 | 116,862 / 11 | 391,774 / 64 |
| Plan | 274,912 / 53 | 160,788 / 24 | 435,700 / 77 |
| Winter night with scale | 302,496 / 66 | 211,658 / 54 | 514,154 / 120 |

The focused check exercises presets, stage and motion combinations, finite geometry, instance capacities, planted colours and locator counts. All 27 selector choices were exercised in the mobile layout. Still views redraw on change.
