# Odu: rights and provenance register (P3-03F-C)

Evaluation candidate only. Prepared 1 December 2026 UTC by Claude Code on branch `research/p3-03f-claude-humanoid-construction`, from `main` at `ce0fcaf`. The governing permission is the owner's P3-03E public-delivery decision as extended to this independent experiment by the P3-03F-C authorization. That covers public repository delivery of the evaluation-only master, GLB and captures, with no new license grant. Public visibility gives no one else a right to reuse this material. No project or asset license is added here.

## What was used, and what was not

Every geometric, textile, rig and motion component was generated from an empty Blender scene by the scripts in [`scripts/`](scripts/), with fixed seeds. No meshes, rigs, animations, textures, HDRIs, fonts or scans were imported. No CharacterForge asset, Codex P3-03F file or branch, earlier fixture, library character or online model was opened, adapted or used. No reference images were consulted. The design came from the written brief and the Celestial Folkcraft notes already in the repository. No external service, paid resource or new installation was used.

## Components

| Component | Author and origin | Source and recovery | Dependencies and transformations | Grant and restrictions |
| --- | --- | --- | --- | --- |
| Design ("Odu", a rounded storybook-doll resident) | Claude Code under owner direction, 1 Dec 2026 | Written design intent in the [report](../../../../research/phase-3/03-assets/P3-03F-Claude-humanoid.md) and parameters in `master/appearance_params.json` | None | Owner P3-03E/P3-03F-C permission. AI-assisted; copyright status unverified (see below) |
| Body, face and expression shapes (`Odu_Body`, shape keys `Smile`, `BrowRaise`) | Same | `build_appearance.py` (metaball body, voxel remesh 5.8 mm, face subdivision, analytic feature displacement, linear float vertex colours `SkinTone`); `rig_animate.py` (shape keys) | Blender 4.3.2 metaball, Remesh and Smooth operators; faces with more than four corners triangulated for tangent export | Same |
| Eyes and lash lines (`Odu_Eye_L/R`, `Odu_Lashes_L/R`) | Same | `build_appearance.py` | UV spheres, procedurally marched lid edge | Same |
| Scalp shell and coils (`Odu_Hair`) | Same | `build_appearance.py`: hairline control points, 260 puffs, 1,700 curl clusters, 1,700 shell coils and 520 edge coils from seed 3141 | Mesh generated directly; no particle system | Same |
| Pullover, rib bands and felt star (`Odu_Pullover`, `Odu_FeltStar`) | Same | `build_appearance.py`: plane-cut body shell, 13 mm ease, metric cylindrical UVs, generated 2×2 rib bands | Original stitch field computed in NumPy (see next row) | Same |
| Knit bake sources and maps | Same | `master/textures/knit_height.png` (linear source), `knit_normal_gl.png` (linear, OpenGL +Y), `knit_roughness.png` (linear), `knit_basecolor_marigold.png` and `knit_basecolor_cream.png` (sRGB). All derived from the height field by `build_appearance.py` and packed in the master | No photographic or third-party input. The CC0 Poly Haven fleece in the shared fixture pack was **not** used | Same |
| Rig, weights and actions (`Odu_Rig`, 22 bones; `Idle`, `Greeting`, `Greeting_Face`, `Walk`) | Same | `rig_animate.py`: proximity skin weights (power 6, top 4), keyed Euler actions, NLA export tracks | None borrowed | Same |
| Scripts and tooling | Same | `scripts/*.py`, `scripts/run_blender.sh`. Copies of `build_appearance.py`, `rig_animate.py` and `render_views.py` are also embedded as text blocks in the master | Blender 4.3.2 (`32f5fdce0a0a`, GPL-licensed application), bundled glTF exporter 4.3.47, embedded Python 3.11.9 with its NumPy. Pillow (system Python 3.12.3) used only for contact sheets | Blender's license FAQ treats scripts that drive its Python API as needing GPL compatibility when distributed as Blender extensions. These are project authoring scripts, not a released add-on. **Licensing of the scripts is left to the owner's pending project-licensing decision**; nothing is declared here |
| Candidate export (`export/odu_candidate.glb`) | Exported from the master by `export_glb.py` | Recipe in `export/odu_candidate_recipe.json` | Contains only the rows above | Evaluation only |
| Renders and animation frames (`renders/`) | Cycles CPU renders of the master | `render_views.py`, `anim_evidence.py`, `knit_diag.py` | Light and camera intent from `research/phase-3/03-assets/fixture-manifest.json`; no environment asset rendered | Evaluation captures for founder review |
| Existing environment control | Not used | — | The frozen curved-ground/knit control was not loaded or rendered with this character | — |

## Open rights qualifications

Whether, and how far, the AI-assisted components are protected by copyright is not established here. Neither the owner's permission nor this register asserts ownership beyond what the applicable service terms and law provide, and those terms were not re-verified in this session. Script licensing is open for the reason given above. No restricted, private or personal material is included. Large binaries were checked against GitHub's 100 MB per-file limit before commit: the master is about 21 MB and the GLB about 36 MB.

## Digests

See [`evidence/hashes.sha256`](evidence/hashes.sha256), which covers every committed file in this directory, generated at commit time.
