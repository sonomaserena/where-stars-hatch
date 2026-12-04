# Planet doll test (Babylon.js and PlayCanvas)

A private, matched comparison prototype for Gate 2. The same doll walks on the same small, fully traversable round planet, built once in Babylon.js and once in PlayCanvas, so the founder can compare the two engines on an iPhone. It is an isolated feasibility prototype, not production code, and it selects no engine.

Research record and findings: [P3-04A](../../../../research/phase-3/04-engine-comparison/P3-04A-planet-doll.md).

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

The doll is loaded from the same bytes in both. The Walk clip's root travel is zeroed in a working copy, again identically in both, so the code moves the doll.

## Engine-specific adapters

`babylon.js` and `playcanvas.js` implement the small adapter interface in `shared/app.js`. Three deliberate differences keep the two outputs equivalent:

- **Triangle winding.** Babylon runs in right-handed mode and treats the opposite winding as front-facing, so its adapter reverses the shared triangles' index order. The geometry and normals are unchanged.
- **Light units.** The engines scale light intensity differently. The values in `shared/look.js` (Babylon sun 4.3 and ambient 0.55, PlayCanvas sun 1.1 and ambient 0.45) were calibrated so that the matte cottage wall and the grass render within about 5% of each other in local renders. Differences in the doll's own materials (skin sheen, hair, wool) are left alone, because those are the engine differences under evaluation.
- **Shadow component.** Babylon's shadow scene component is imported by name, because the bundler drops a bare side-effect import.

## Private asset custody

The doll GLB is private and is never committed. `build.mjs` reads it from `H_GLB`, or by default `/home/user/wsh-private-rebuild/h-doll.glb`, and refuses any file whose SHA-256 differs from:

- SHA-256: `bc65c7fd2d640311b5c4890f9bb27ed61082205db2b3c6600a420ef06dec4bb5`
- Size: 49,905,296 bytes

It writes the doll into `dist/model/` as three base64 text parts, because the private host serves text but not raw binary. The page decodes the parts and checks the full SHA-256 before starting. `dist/` and `node_modules/` are ignored by Git.

## Build and run

```sh
npm install
node build.mjs          # prints the build ID and the doll hash
```

Serve `dist/` over HTTP and open `index.html`, or `index.html#babylon` / `#playcanvas`. The query string `?sun=&ambient=&pcSun=&pcAmbient=` overrides the light values, for local calibration only.

## Versions

- @babylonjs/core 9.38.0 and @babylonjs/loaders 9.38.0
- playcanvas 2.24.2
- esbuild 0.27.0
