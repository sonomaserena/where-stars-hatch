# Moon Garden · LM-01, Round 1

[Owner review](https://wsh-lookdev-room.neptune-archives.workers.dev/moon-garden/) · [Hero](../../../concept-art/places/LM-01-moon-garden.png) · [Proportions](../../../concept-art/places/LM-01-supplement-r01.png) · [Joins](../../../concept-art/places/LM-01-supplement-r01-page-2.png) · [States](../../../concept-art/places/LM-01-supplement-r01-page-3.png)

Crosswalk c4tgwp, brief rr25nw. The R01 supplement (source 18cb53d, accepted sheets at 03d55343) governs the low twelve-piece collar, moss skirt, tucked spokes, open sandstone seat, inward arched bench and five-petal wool flowers. The east side now uses the actual ARC-001 exterior, Starpost and seasonal planting. The house hides when the camera would pass through it.

Drag to orbit, pinch or scroll to zoom. Choose a view to reframe. Garden restores a mixed preset. Growth isolates a stage across occupied plots, populating an empty garden for inspection. Open bud plays once and returns to Still in bloom. The sample Moon signs in garden.js are fixed test fixtures. Both flowers on a fork use their planting colour. No clock, save data or gameplay hooks are active. The exported anchors use metres, +X east and +Y up.

Open the private room first on a new device and choose **Moon Garden**. From experiments/lookdev-room run `bash build.sh` with the room dependencies installed. Serve dist over HTTP and visit /moon-garden/. The build runs the garden checks. The room provides the shared PBR maps, felt, lighting, Starpost and cottage material recipes. The checked-in exterior and decoder can be regenerated with `python3 exterior.py` here in a clone containing 2158bdce. No game integration.

## Mobile geometry pass

Baseline f2554831, approved in Crosswalk p8v3ri. Compare the same portrait Chromium software WebGL viewport (390 × 844, touch enabled), Spring Morning, Still, Nearly full unless noted. Numbers are submitted triangles / draw calls including shadow passes. Snow caps are extra in Winter. Background includes the path, cottage, meadow and any scale figures.

Append `?audit` to the private garden URL and inspect the console table or `output.dataset.parts` for a frame. Counts change with the camera. The baseline breakdown used grid indices, instance counts and casting flags, reconciled against the original frame totals.

| Hero part | Before | After |
|---|---:|---:|
| Fieldstones | 15,232 / 4 | 4,176 / 4 |
| Moss | 67,584 / 3 | 11,264 / 2 |
| Rim and dowels | 13,824 / 4 | 5,088 / 3 |
| Soil | 33,216 / 2 | 6,112 / 2 |
| Cords | 22,464 / 2 | 2,760 / 1 |
| Centre stone | 1,280 / 2 | 480 / 2 |
| Bench | 28,128 / 16 | 6,160 / 14 |
| Flowers | 73,440 / 15 | 12,852 / 9 |
| Leaves | 17,280 / 3 | 4,224 / 2 |
| Stems | 2,464 / 2 | 1,232 / 2 |
| Snow caps | 21,824 / 12 | 10,720 / 12 |

| View | LM-01 before → after | Background before → after | Total before → after |
|---|---:|---:|---:|
| Hero | 274,912 / 53 → 54,348 / 41 | 208,692 / 44 → 144,789 / 44 | 483,604 / 97 → 199,137 / 85 |
| Macro join | 274,912 / 53 → 38,044 / 41 | 169,843 / 29 → 81,383 / 28 | 444,755 / 82 → 119,427 / 69 |
| Behind bench | 274,912 / 53 → 54,348 / 41 | 116,862 / 11 → 60,259 / 11 | 391,774 / 64 → 114,607 / 52 |
| Plot close-up | 274,912 / 53 → 54,628 / 50 | 173,200 / 34 → 85,965 / 34 | 448,112 / 87 → 140,593 / 84 |
| Empty Spring | 181,728 / 33 → 36,040 / 28 | 208,692 / 44 → 144,789 / 44 | 390,420 / 77 → 180,829 / 72 |
| Empty Winter | 203,552 / 45 → 46,760 / 40 | 189,014 / 42 → 134,127 / 42 | 392,566 / 87 → 180,887 / 82 |

The close meshes keep the petal folds, looped moss, twisted yarn and stone outlines near the lens. Off-camera instances are filtered separately from the sun's casters. All petal dyes share one instanced shadow batch. Tiny wear marks and crumbs rely on the room textures and simpler surface geometry. The soil retains its original height samples, normals and frost colours, with fewer triangles connecting them.

The five requested views were visually compared locally. A device check of movement and frame rate on iPhone Safari is still needed before graduation.
