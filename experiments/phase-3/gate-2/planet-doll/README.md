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

The doll is loaded from the same bytes in both. The Walk clip's root travel is zeroed in a working copy, again identically in both, so the code moves the doll.

## Engine-specific adapters

`babylon.js` and `playcanvas.js` implement the small adapter interface in `shared/app.js`. Three deliberate differences keep the two outputs equivalent:

- **Triangle winding.** Babylon runs in right-handed mode and treats the opposite winding as front-facing, so its adapter reverses the shared triangles' index order. The geometry and normals are unchanged.
- **Light units.** The engines scale light intensity differently. The values in `shared/look.js` (Babylon sun 4.3 and ambient 0.55, PlayCanvas sun 1.1 and ambient 0.45) were calibrated so that the matte cottage wall and the grass render within about 5% of each other in local renders. Differences in the doll's own materials (skin sheen, hair, wool) are left alone, because those are the engine differences under evaluation.
- **Shadow component.** Babylon's shadow scene component is imported by name, because the bundler drops a bare side-effect import.

## The doll files

The doll files are in the repository, in [assets/doll](../../../../assets/doll/README.md) (decision D-010). The test uses a light copy made by `light-doll.py` (decision D-007) from the frozen doll. The frozen doll is never modified, and the script refuses to overwrite an existing file.

- Frozen doll: `h-doll.glb`, 49,905,296 bytes, SHA-256 `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5`
- Light copy: `h-doll-light.glb`, 13,235,220 bytes, SHA-256 `08640765996d3462f6846490160b2ece0e426124ce14df460d8d0489bfa1ace0`

In the light copy, geometry, rig, animation and materials are byte-identical. Textures become JPEG, the skin maps go from 4096 to 2048 px and the roughness maps to 1024 px, and normal maps are renormalised.

`build.mjs` reads the light copy from `H_GLB`, or by default `assets/doll/h-doll-light.glb`, and refuses any other file. It writes ONE self-contained `dist/index.html` (about 14.6 MB, under the host's 16 MiB page limit) holding both engine bundles and the doll, each gzip-compressed and base64-encoded in a non-executing `<script type="text/plain">` block.

The page unpacks them with `DecompressionStream` and starts the engine as a blob module, falling back to an inline module. It checks the doll's full SHA-256 after unpacking.

Everything is in one page because the private host authorizes a page's separate files with a cookie, and iPhone browsers block that cookie in the embedded frame, so any separate file returns HTTP 403 there. See P3-04A. `dist/` and `node_modules/` are ignored by Git.

## Build and run

```sh
npm install
node build.mjs          # prints the build ID and the doll hash
```

Open `dist/index.html` over HTTP, or `index.html#babylon` / `#playcanvas`. The query string `?sun=&ambient=&pcSun=&pcAmbient=` overrides the light values, for local calibration only.

## Versions

- @babylonjs/core 9.38.0 and @babylonjs/loaders 9.38.0
- playcanvas 2.24.2
- esbuild 0.27.0
