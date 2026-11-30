# P3-02C — Physical iPhone observation and independent review

**Date:** November 30, 2026. Reference Device 01: owner-confirmed iPhone SE (2nd generation, A13 Bionic), iOS 18.7.8, Safari portrait.

The owner responded to the P3-02C phone-test handoff with "Done and confirmed working on my phone" and supplied a physical Safari screenshot. The screenshot shows build `P3-02C-7bd34a36c95c`, Godot 4.7.2, WebGL2, blue egg, counter 1, readable footer, viewport 375 × 547 CSS pixels, DPR 2, render 375 × 547, and chart not run.

| Check | Disposition |
| --- | --- |
| HTTPS preview delivery and correct build identity | PASS — owner report and screenshot matched committed metadata |
| Rendered fixture and tap-to-blue/counter 1 | PASS — owner report and screenshot |
| Repeat tap, refresh/reset and brief app switch/resume | Owner reported completion and working preview in response to the requested checklist; individual outcomes not separately stated or captured. Chromium repeat-tap and reload checks are documented in browser evidence. |
| Controlled cold launches, load timing, network and thermal observations | Not measured on device |

**Preview:** https://sonomaserena.github.io/where-stars-hatch/godot/

**Evidence identity:** source commit `7bd34a36c95c119b0d2014b24639db19b4f00adc`; original final review commit `95078e2f72f63fb7427847a28eb7e20005da93e6`; immutable preview artifact commit `bac6eca46dddb9049613e0a54dd33cc09c46e216`. Published build metadata identifies the same source and build as the physical screenshot. Independent GitHub comparison confirmed the preview commit adds only ten files under godot/ relative to the accepted PlayCanvas artifact; earlier previews remain unchanged.

## Independent disposition

Recommend acceptance of basic Godot Web Compatibility screening. Inspected the report, initial prerequisite evidence, official-template acquisition record, export recipe and preset, fixture shader, visual comparison, initial packaging diagnostic, recovery log and remote artifact metadata. Did not independently rerun exports or verify downloaded template bytes. Accept Codex's recorded acquisition/hash verification, clean builds and remote artifact recovery. The original missing-template blocker was resolved through the owner-authorized official bundle download, extracting only the required release template. Preserve the initial node-ID nondeterminism and corrective rebuild evidence.

Matched Chromium silhouette intersection-over-union was 99.72% amber and 99.66% blue against PlayCanvas at 375 × 547. Godot uses a custom unshaded fixture shader, reflected coordinates, analytic normals and triangle-based hit testing. This demonstrates fixture equivalence, not built-in material or authoring workflow equivalence. The 39,939,822-byte uncompressed export includes 39,514,754 bytes WASM; it is not a measured network transfer or comparable compressed archive size. Runtime performance, memory, thermal endurance, native Godot, Unity/URP, hosted PlayCanvas and independent astronomical correctness remain untested or blocked as previously recorded. No final Gate 1 completion, engine selection or production architecture claim.

Recommend owner acceptance and merge, then a compact Gate 1 comparative assessment including unresolved operational routes and independent chart reference work, before advancing to representative asset experiments. No further deployment or main merge authorized by this observation.
