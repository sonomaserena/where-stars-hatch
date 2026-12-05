# Planet doll test (Babylon.js and PlayCanvas)

A private, matched comparison prototype for Gate 2. The same doll walks on the same small, fully traversable round planet, built once in Babylon.js and once in PlayCanvas, so the founder can compare the two engines on an iPhone. It is an isolated feasibility prototype, not production code, and it selects no engine.

Research records and findings: [P3-04A](../../../../research/phase-3/04-engine-comparison/P3-04A-planet-doll.md) (the planet) and [P3-04C](../../../../research/phase-3/04-engine-comparison/P3-04C-busy-planet.md) (the Busy planet stress test).

## What is matched

Everything in `shared/` runs identically in both engines:

- **Planet.** Radius 7 m, an icosphere at subdivision 5, with vertex-coloured meadow and paths.
- **Scenery.** One merged, vertex-coloured mesh built from a fixed seed:
  - a cottage at the north pole
  - a pond with a jetty, a bench and a lantern
  - a telescope hill
  - an orchard
  - about 30 trees in loose groves
  - bushes and flower patches
- **Walking and collisions.** Movement on the sphere, obstacle push-back, and a timed test that walks toward the next place on the loop.
- **Camera.** The same camera rules: its up vector is the surface normal, it never enters the cottage, and it has three views (wander, closer, planet).
- **Timing and input.** The 30-second test, frame timing from the page clock, and touch, keyboard and results handling.
- **Lighting.**
  - Light directions follow the doll, and only the doll casts shadows.
  - Both engines use ACES tone mapping, a pixel ratio capped at 2, and a 50° field of view.
  - The sky is a CSS gradient behind a transparent canvas, so it is identical in both.

## Busy planet variant (P3-04C)

The menu offers both engines in two variants. The page passes the choice to the engine code as `window.__planetVariant` (`planet` or `busy`), and the hash is `#playcanvas-busy` or `#babylon-busy` for the busy one.

- **Scenery.** `buildDecor(true)` builds everything the baseline does, byte for byte, then a second pass from the same seeded builder adds trees at 1.3 m spacing and more bushes, still off the paths and places. The result is 68 trees and 92 bushes, against 32 and 46.
- **Wanderers.** Two more copies of the doll, made from the one loaded file in each engine (`instantiateModelsToScene` in Babylon.js, `instantiateRenderEntity` in PlayCanvas). Each copy has its own skeleton and animation, and shares mesh and materials. The adapters' `loadDoll(bytes, copies)` returns a handle per copy, with `play(name, rate, phase)` and `set(position, rotation)`. `shared/app.js` walks the copies round the places in opposite directions, with pauses and phase-offset clips. A wanderer that stalls against the bench and the pond veers aside for a moment.
- **Matched choices.** The copies receive shadows but cast none, in both engines. They use each engine's normal culling.
- **Results card.** It names the variant and gives the triangle count of the scene, worked out from the shared geometry and the doll file.

## Walk pace

The walk clip plays at `WALK_RATE` times the stick's push, with a floor of half, and its pace follows the stick for the whole walk (`setRate` in each adapter). Until December 5 the pace was fixed when walking began, so a gentle first push left the legs at half pace. See P3-04C.

## Jog (P3-04B)

At a push of 75% or more the doll jogs (`JOG_ON`), and it stays jogging until the push falls below 65% (`JOG_OFF`). Speed eases toward its target over about a quarter second, and the Jog clip plays at speed ÷ `JOG_SPEED` (2.0 m/s), so its planted feet hold still at any push. The timed test and the keyboard run at full push, so they jog. The wandering dolls keep walking. If the doll file has no Jog clip, the page only walks. The jog was authored by the scripts in [jog/](jog/); see the [P3-04B record](../../../../research/phase-3/04-engine-comparison/P3-04B-jog.md).

The doll is loaded from the same bytes in both. The Walk clip's root travel is zeroed in a working copy, again identically in both, so the code moves the doll.

## Engine-specific adapters

`babylon.js` and `playcanvas.js` implement the small adapter interface in `shared/app.js`. Three deliberate differences keep the two outputs equivalent:

- **Triangle winding.** Babylon runs in right-handed mode and treats the opposite winding as front-facing, so its adapter reverses the shared triangles' index order. The geometry and normals are unchanged.
- **Light units.** The engines scale light intensity differently. The values in `shared/look.js` (Babylon sun 4.3 and ambient 0.55, PlayCanvas sun 1.1 and ambient 0.45) were calibrated so that the matte cottage wall and the grass render within about 5% of each other in local renders. Differences in the doll's own materials (skin sheen, hair, wool) are left alone, because those are the engine differences under evaluation.
- **Shadow component.** Babylon's shadow scene component is imported by name, because the bundler drops a bare side-effect import.

## The doll files

The doll files are in the repository, in [assets/doll](../../../../assets/doll/README.md) (decision D-010). The test uses light copies made by `light-doll.py` (decision D-007). Since P3-04D the page carries two: the light copy of the jog candidate `h-doll-jog.glb` (the doll as now) and the light copy of the half-weight candidate `h-doll-slim-half.glb` (issue #7, scripts in [slim/](slim/)). The menu chooses between them. The frozen doll is never modified, and the script refuses to overwrite an existing file.

- Frozen doll: `h-doll.glb`, 49,905,296 bytes, SHA-256 `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5`
- Light copy of the frozen doll: `h-doll-light.glb`, 13,235,220 bytes, SHA-256 `08640765996d3462f6846490160b2ece0e426124ce14df460d8d0489bfa1ace0`
- Jog candidate: `h-doll-jog.glb`, 49,954,748 bytes, SHA-256 `dfce9343f318a879f98e94c48d51bafc7f90731b9dbec7ef1a7df65aa20a3277`
- Its light copy, used by the page: `h-doll-jog-light.glb`, 13,284,672 bytes, SHA-256 `160df0303c09aae9e3d39cb296f4d92ec20b574a77d0c5af50ef1d566ad5f010`
- Half-weight candidate: `h-doll-slim-half.glb`, 46,247,088 bytes, SHA-256 `e49837c7211149278c9af7ea0ed30fd03206dba9db6c913c2aee6e6d328560fc`
- Its light copy, used by the page: `h-doll-slim-half-light.glb`, 9,577,028 bytes, SHA-256 `f5411ee191bc6116589cf7b2eac1c015d2c85fb57e4c94e2b8b8f88effac6af2`

In the light copy, geometry, rig, animation and materials are byte-identical. Textures become JPEG, the skin maps go from 4096 to 2048 px and the roughness maps to 1024 px, and normal maps are renormalised.

`build.mjs` reads both light copies from `assets/doll` and refuses any file whose hash differs from the recorded one. It writes ONE self-contained `dist/index.html` (16.25 MB, under the host's 16 MiB page limit of 16,777,216 bytes) holding both engine bundles and both dolls, each gzip-compressed and base85-encoded in a non-executing `<script type="text/plain">` block. The dolls' texture images are identical, so they travel once and are put back into each doll in the browser; the rest of each doll is byte-shuffled before gzip. Both steps are there only to fit two dolls in one page.

The page unpacks them with `DecompressionStream` and starts the engine as a blob module, falling back to an inline module. It checks the reassembled doll's full SHA-256 against the recorded file.

Everything is in one page because the private host authorizes a page's separate files with a cookie, and iPhone browsers block that cookie in the embedded frame, so any separate file returns HTTP 403 there. See P3-04A. `dist/` and `node_modules/` are ignored by Git.

## Build and run

```sh
npm install
node build.mjs          # prints the build ID and the doll hash
```

Open `dist/index.html` over HTTP, or `index.html#<engine>-<variant>-<doll>`, e.g. `#playcanvas-busy-slim` or `#babylon-planet-now`. The query string `?sun=&ambient=&pcSun=&pcAmbient=` overrides the light values, for local calibration only.

## Versions

- @babylonjs/core 9.38.0 and @babylonjs/loaders 9.38.0
- playcanvas 2.24.2
- esbuild 0.27.0
