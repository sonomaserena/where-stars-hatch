# First visual benchmark: existing cottage garden

Status: founder-approved target; implementation and measurements pending. Use current playable garden as baseline (terrain, pond, path, cottage, trees, residents/companion), not a new area or redesign. Coordinate with active author; no duplicate assignments.

## Work sequence

| Stage | Scope and evidence |
| --- | --- |
| Capture | Pin exact build/asset hashes, current settings, fixed Wander, Look Closer and Little Universe framing, representative day phase and synthetic garden seed. Baseline screenshot/contact sheet and performance. |
| Materials | One representative felt tree/canopy with approved tree sheet; grass/path, painted wood, roof, cloth/companion, ceramic/stone and pond where present. Compare before/after in same lighting. Verify material families and genotype tint. |
| Lighting | Compare current and candidate morning, afternoon, dusk, night; show path and faces, local lanterns, shadows, halo and water. Adjust exposures and colors only as needed. |
| Seasonal | Compare approved tree silhouettes across four seasons, geometry changes as specified, textures and palette. Keep underlying interaction and traversal unchanged. |
| Runtime | Same candidate at representative quality profiles; inspect actual phone-distance detail, animation and camera clearance, shadows, UI contrast, render artifacts, loading and frame time. |
| Acceptance | Consolidate one short before/after contact sheet and findings for founder; record accepted asset/material revisions, measured device limitations, rollback and reusable recipes. Expand only as ordinary asset production warrants. |

Use exact identical camera, resolution, seed and time for A/B; distinguish browser emulation and actual iPhone. Record device/browser, duration, cold/warm load, median/p95 frame time, visible triangles/draw calls, transfer bytes, memory estimate and thermal observations (or unmeasured). Set budgets based on the baseline and founder experience; no arbitrary quality threshold. Visual targets: handcrafted texture readable close up, quiet coherent palette, recognizable silhouettes, soft dimensional light, no distracting noise or plastic sheen, legible paths at all times, no regressions in movement/interactions. Do not introduce a new user-facing settings screen solely for this benchmark. For assigned [D-192 visual polish](visual-development.md#subtle-grounding-readable-values-and-quiet-water-d-192), compare only the affected prop/contact or pond edge; use an offline grayscale readability view when relevant, never an extra game filter. Preserve existing lighting and accepted props, constrain draw passes/memory and keep the better baseline if the proposed improvement is not evident.
