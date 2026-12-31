# Celestial Folkcraft visual development (D-021)

Founder-approved production direction, December 9, 2026. PlayCanvas remains the engine. Apply this standard to new or revised visual assets and a bounded look-development pass as ordinary development permits. Preserve gameplay, genetics, camera modes, UI, real-sky timing, reduced motion, existing approved concepts and masters. Do not migrate engines, add dependencies, spend credits or deploy publicly under this approval.

## Source-first integration

Read [art direction](../../design/game-design.md#celestial-folkcraft), D-019/D-020, the current asset record, and the actual renderer at the assignment's pinned branch/commit. The inspected fox-budling branch (da08c9afaba7fa8bfd4e3a187e87e9415ea8ab93) has PlayCanvas 2.24.2, ACES/sRGB camera, a directional shadow light, ambient/day-light controls and felt sheen in game/src/render/playcanvas.js. Main did not contain that game directory at integration time; bring these shared instructions/tools into active branches at a safe checkpoint, never replace live renderer code from an obsolete baseline. Verify actual material types, UVs/tangents, color-space settings, asset instancing, lighting and device budget before editing.

## Material library and asset preparation

Use [library.json](../materials/library.json) and [Blender recipe helpers](../materials/blender_recipes.py) for editable starting looks, not fixed art or approved numerical targets. Material assignments and seed/UV scale should be stable, shared and recorded. Preserve genetic and wardrobe tint channels; use neutral modulation maps or deliberate tint variants, avoid multiplying two saturated colors or baking one chart into a universal asset. Use founder concept sheets as visual targets only, not texture pixels or generative input without existing authorization. Record sheet revision, map provenance, physical/relative texture scale and approved deviations.

| Surface | Visual construction |
| --- | --- |
| Felt, plush, foliage | Fine matte fibers via normal/bump and muted tonal variation; actual layered silhouettes, no giant noise or bridging felt shells |
| Grass and soil | Soft mottling, small tufts near paths, curvature-safe UV/coordinate mapping; do not cover navigable paths |
| Wood and roofing | Grain aligned to parts; painted variation; visibly layered shingles and actual door/window openings |
| Knit, yarn, woven fabric | Directional stitches/weave and seams where visible; preserve fit and articulation; use actual knit design when required |
| Ceramics, stone, brass, paper | Restrained glaze or metal response, mottling and subtle grain, avoid uniform plastic highlights |
| Water and celestial glow | Preserve readability, gentle ripples/local emissive detail; avoid unnecessary transparency overdraw or heavy global bloom |

## Texture baking / export contract

1. Save approved geometry/rig checkpoint and original editable procedural materials. Inspect texel density, UV direction, seams, mipmap bleed, scale and necessary negative space. Do not alter topology merely for texture appearance.
2. Use a disposable Blender copy with stable UVs. Bake base color without scene lights/shadows (e.g. diffuse color only or emission transfer); bake tangent-space normal for detail; bake roughness and metallic as linear data; AO only where justified, and avoid baking moving cast shadows into color. Set active image nodes and proper targets; bake with margins appropriate to resolution and atlas padding. Use a cage/high-to-low projection only when needed and inspect for ray misses. Record engine/version, settings, seed, dimensions, maps and file hashes.
3. Base color/emissive are sRGB; normals, roughness, metalness and AO are non-color/linear. glTF standard packed ORM: R=occlusion, G=roughness, B=metalness (omit unused maps or use correct constant channels). Tangent normals use +Y convention; verify in actual renderer with a known bump fixture. Use UV0 unless an explicitly verified secondary set is needed. Preserve authoring originals; optimize derived textures only after baseline.
4. Build exporter-compatible Principled/Image Texture/Normal Map nodes, verify the exported GLB rather than assuming procedural Blender shaders travel through glTF. In PlayCanvas StandardMaterial, inspect glossInvert: authored gloss commonly equals 1-roughness; imported glTF materials may already use roughness with glossInvert. Do not invert twice. Preserve imported material maps rather than replacing them with constant gloss/shading overrides; test sheen and tint on the actual pinned engine. Procedurally generated scene meshes need valid UVs/tangents or a validated alternative, not arbitrary texture assignment.
5. Run existing Asset Foundry geometry, articulation and GLB checks. Compare source, baked, imported and in-game renders at same scale, camera and light; inspect seams and movement. Do not claim parity from map existence alone.

## Lighting, seasons and quality profiles

Use [quality-profiles.json](quality-profiles.json) as comparison inputs, not a live runtime config. Keep existing sun/moon direction and timing; tune color/intensity/ambient and exposure independently, with morning pearl-blue/gold, warm afternoon, peach/lavender dusk and indigo moonlit night. Maintain visible paths and UI contrast at night. Prefer soft key/fill, contact cues and local window/lantern emissive before expensive screen effects. Test tone mapping and color transformations once; preserve material color consistency across time. Use restrained rim light and existing astronomical logic. Consider environment lighting or baked/static AO only after comparing actual benefit/cost, no global bloom requirement.

Reuse species-specific topology and seasonal palette/material variants where appropriate; use separate branch/leaf/flower/snow geometry when the approved sheet requires actual silhouette change. Winter deciduous trees may need exposed branches, evergreens retain characteristic foliage. Do not recolor every tree identically; founder sheets govern. Keep seasonal visual data outside gameplay semantics.

Start at baseline/current measured configuration, test one change at a time. Profiles are candidates: texture size caps, shadow resolution and pixel ratio, with optional effects disabled by default. Measure mipmaps, draw calls, triangle count, loaded/download bytes, texture/GPU memory estimates, frame-time median/p95, loading and thermal behavior on founder iPhone; compare same scene/camera/time/device. Avoid per-instance texture duplication. Share maps/materials, instance foliage, reuse atlases only if compatible, and choose compression/LOD after observed tradeoffs and rights/compatibility review. Do not add custom shaders or a second engine unless a demonstrated blocker justifies separate approval. Retain reversible quality options and baseline. No universal FPS guarantee or unsupported device claim.

## Subtle grounding, readable values and quiet water (D-192)

Founder-approved December 31, 2026. KyLove (@Kong_Hank)'s visual sheets are inspiration, not measured isolated shader tests. Preserve existing tinted felt shadows, rim/fill, root-to-tip grass colour, seasonal motes/fireflies and pond gradient/ripples in the live renderer.

- **Nestled props (4.1, new 6.3 places):** pilot one static stone or wood prop whose contact looks pasted on. Try subtle local-base colour/AO or season-appropriate ground tint in existing vertex/baked material data; use local radial up on the planet, actual object scale and indoor floor tones rather than world Y or a fixed height. No baked moving shadows, extra shadow/AO pass, changed collision or new large textures. Extend on new eligible props only if visibly better.
- **Readability (scenery/lighting, 8.8):** make an offline grayscale view of the same ordinary frame, especially in dark woodland or lantern light. Can players distinguish the doll, little one, route and relevant interaction at phone size across day/dusk/night and representative light/deep skin, hair and companion colours? Fix diagnosed local value separation/composition with existing materials/fill. No blanket desaturation, mandatory markers, altered approved palettes, in-game grayscale filter or optional camera.
- **Quiet pond (4.1):** compare a thin broken pale thread-like waterline and small stone/reed-contact ripples using current radial cap/vertex data or existing ripple geometry. Keep still-water softness, fishing/frog effects, pond collision/jetty and seasons. No ocean surf, busy caustics, scene-depth or new reflection pass, or heavy transparency.
- **Celestial detail:** in an assigned future effect only, try restrained edge-weighted local glow and a readable core using existing halo/emissive paths. Respect reduced motion; no new global bloom, wide cyan rims, cel outlines, flashes, hit-stop, combat sparks or extra particles. Do not retouch accepted Planet or character assets.

Use the existing [garden benchmark](garden-benchmark.md): same camera, light, seed, season and resolution; compare ordinary/close views, frame-time median/p95, draw calls, memory and relevant bytes on actual iPhone. Aim for no extra draw passes and preserve felt/colour/16 MiB fallback. One useful comparison and bounded correction; keep baseline if benefit isn't evident. No extra gate, new phase, dependency, spend, build or release.

## Garden benchmark and incremental rollout

Use [benchmark](garden-benchmark.md) as the first integrated visual target. Finish representative surfaces in a small existing garden area before mass rollout, while ongoing construction continues. Apply material families as new assets arrive; no need to rebuild accepted growth meshes merely to complete a future color pass. Record incremental evidence in existing asset records. Founder artistic feedback governs visual acceptance. Promote recipes and lighting only after representative runtime and device qualification.

References checked December 9, 2026: [PlayCanvas StandardMaterial API](https://api.playcanvas.com/engine/classes/StandardMaterial.html) (current docs differ slightly from pinned 2.24.2), [physical materials](https://developer.playcanvas.com/user-manual/graphics/physical-rendering/physical-materials/), [Blender render baking](https://docs.blender.org/manual/en/latest/render/cycles/baking.html), [Blender glTF export](https://docs.blender.org/manual/en/4.2/addons/import_export/scene_gltf2.html) (consult exact installed version). Documentation proves capability, not tested game integration.
