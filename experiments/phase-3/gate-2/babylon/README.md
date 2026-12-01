# P3-03B · Babylon.js engineering controls

This isolated code-only WebGL2 fixture uses the accepted Gate 2 assets unaltered. See the [experiment report](../../../../research/phase-3/03-assets/P3-03B-babylon.md) and [approved manifest](../../../../research/phase-3/03-assets/fixture-manifest.json).

## Build

From this directory at the experiment commit, using Node 24.22.3 and npm 11.19.1:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
python -m http.server 8797 --bind 127.0.0.1 --directory dist
```

The build checks the frozen manifest and both GLB hashes before bundling. Dist includes the two source GLBs, manifest, notices, bundle, HTML and a SHA-256/size manifest with a source-derived build ID. Serve it over HTTP or the approved existing HTTPS route.

## Repeat the browser checks

With an existing Playwright installation, point `PLAYWRIGHT_MODULE` at its package directory or expose it through Node module resolution. `CHROMIUM` defaults to `/usr/bin/chromium`. Start with a fresh results directory so the run preserves the recorded evidence.

```sh
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3-03b-baseline baseline
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3-03b-diagnostics diagnostics
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3-03b-touch touch
```

The baseline captures unanimated rest before seeking the source clip timestamps. It logs native mesh, material, texture, skeleton and clip metadata, plus camera, light and portrait resolution per view. The diagnostics use separate native material switches and compare restoration by screenshot hash. The touch check supplies Chromium evidence. The physical phone uses the regular URL and the timing disclosure on the page. Browser timing uses navigation and resource entries, JavaScript/engine instrumented spans and a first paint opportunity proxy.

Recover the original static control in a clean checkout with `python ../shared/make_controls.py --output /tmp/p3-03b-controls.glb`. Compare SHA-256 with the frozen manifest before replacing any scratch copy. Use the immutable Pages commit to recover either artifact, and compare all files with its `build.json`. The Knight GLB and the fleece JPGs are recovered as interchange inputs.
