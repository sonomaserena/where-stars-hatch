# Disposable Gate 1 fixture

Babylon is under evaluation, not selected. Original synthetic geometry and behavior are frozen in scene.json; future candidates should reproduce its formulas, tessellation, dimensions, colors, camera and light. Egg axes describe its base ellipsoid; the explicit radial formula adds an egg taper. No external art, textures, chart calculations or player data.

Use Node 24.22.3 and npm 11.19.1:
 
    npm ci --no-audit --no-fund
    npm run build
    python -m http.server 8765 --directory dist

Open localhost:8765. Build requires registry access; runtime uses only local files. Build ID hashes the ordered, filename-delimited source inputs listed in build.mjs (including lockfile), independently of Git metadata. The artifact's build.json retains the full digest.

Apache-2.0 Babylon license and NOTICE are copied into dist. Babylon source is unmodified. esbuild 0.27.0 and its Linux executable use MIT; build-tool notice is preserved with experiment evidence. No account or paid engine service used. Compression/transcoder assets mentioned in upstream NOTICE are not copied or requested by this scene.

Known defect in this preserved run: triangle winding produces inward normals, darkening both meshes. Footer lacks adequate contrast over the ground. Do not reuse as a visual acceptance baseline. See the report before authorizing a corrected experiment.
