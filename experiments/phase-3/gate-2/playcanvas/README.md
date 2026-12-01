# P3-03C · PlayCanvas engineering controls

This code-only WebGL2 fixture imports the [frozen Gate 2 pack](../../../../research/phase-3/03-assets/fixture-manifest.json) through PlayCanvas Engine 2.24.2's container handler. See the [results and founder run card](../../../../research/phase-3/03-assets/P3-03C-playcanvas.md).

## Reproduce the build

From this directory in a clean checkout of the experiment, use Node 24.22.3 and npm 11.19.1.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
python3 -m http.server 8797 --bind 127.0.0.1 --directory dist
```

The build verifies the frozen manifest and both GLBs against their pinned SHA-256 and byte counts. It bundles the native engine and copies the two GLBs, manifest and notices. The browser requests only files from the build's origin. The source fingerprint and output hashes and sizes are in `dist/build.json`. The first-pass build ID is `P3-03C-b5b19d743e71`.

## Reproduce browser evidence

Use Playwright 1.51.1 and Chromium. Set `PLAYWRIGHT_MODULE` to an existing Playwright package if it is outside Node resolution. `CHROMIUM` defaults to `/usr/bin/chromium`. Each results directory must be new.

```sh
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3c-baseline baseline
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3c-diagnostics diagnostics
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3c-touch touch
node browser-check.cjs http://127.0.0.1:8797/ /tmp/p3c-default default
```

Baseline mode records rest, native inventory, all 12 matched views, pose samples and playback state before material changes. Diagnostic mode uses separate native material changes and captures a restored baseline after each. Touch mode checks a trusted lighting tap and normal refresh with timestamped import evidence. Default mode checks the founder URL behavior and saves an emulated portrait screenshot. The inspection query enables deterministic pose and capture controls. Use the regular URL for physical testing.

First frame means return from submitting the initial scene render. The next two animation-frame callbacks provide the paint-opportunity proxy. First control handled includes any wait before the tester acts. ResourceTiming supplies response boundaries and transfer sizes when the browser exposes them. Import times cover the native container loads, including embedded image decode, after both files are fetched. They exclude scene instantiation, which is part of scene setup.

## Recover inputs and artifact

In a clean source checkout, recover the inputs via Git and re-run the build. Generate a scratch copy of the static GLB with the included Python recipe, then compare it to the frozen SHA-256.

```sh
python3 ../shared/make_controls.py --output /tmp/p3c-controls.glb
sha256sum /tmp/p3c-controls.glb ../shared/derived/controls.glb
cmp /tmp/p3c-controls.glb ../shared/derived/controls.glb
```

To retrieve the exact Pages artifact, fetch commit `801b3f092f5ac47073eacdd96e940beaf7f27a5a` in a clean checkout and extract `p3-03c/P3-03C-b5b19d743e71/`. Verify identical filenames and bytes against the locally rebuilt distribution with `diff -qr`. Compare both `build.json` files to the [committed artifact manifest](evidence/first-pass/artifact-manifest.json). Serve the retrieved directory and use `browser-check.cjs` with phase `reimport` for first import and refresh. The Knight file and fleece JPGs are recovered as interchange inputs. The static recipe and texture inputs reproduce the original static export. [Immutable Pages artifact](https://github.com/sonomaserena/where-stars-hatch/tree/801b3f092f5ac47073eacdd96e940beaf7f27a5a/p3-03c/P3-03C-b5b19d743e71)
