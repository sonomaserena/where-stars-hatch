# PlayCanvas Gate 1 fixture

The code-only WebGL2 experiment reads the frozen fixture from the sibling Babylon directory. Restore both directories from the source commit. Use Node 24.22.3 and npm 11.19.1.

```sh
npm ci --no-audit --no-fund
npm run build
python3 -m http.server 8765 --directory dist
```

Open http://localhost:8765. The build needs npm registry access. The browser loads only local files. The build identifier comes from a fingerprint of the ordered, filename-delimited build inputs. The full fingerprint and input list are in `dist/build.json`.
